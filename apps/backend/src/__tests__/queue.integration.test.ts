import { Queue, Worker, type Job, type RedisOptions } from 'bullmq';

/**
 * Redis/BullMQ integration test (AC #9). Proves a real enqueue → process
 * round-trip against a live Redis. Gated on RUN_REDIS_TESTS=1 so the default
 * `pnpm test` (and CI without Redis) stays green — the suite is
 * `describe.skip`ped when the flag is absent. Run via
 * `pnpm --filter backend test:integration:redis` with Docker Redis up.
 *
 * When opted in (flag set) an unreachable Redis FAILS the suite in beforeAll
 * rather than silently passing — a false-green would hide queue regressions.
 */
const shouldRun = process.env.RUN_REDIS_TESTS === '1';
const maybe = shouldRun ? describe : describe.skip;

const REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6379';
const TEST_QUEUE = 'test-e0s6-roundtrip';

function connOptions(): RedisOptions {
  const url = new URL(REDIS_URL);
  return {
    host: url.hostname,
    port: url.port ? Number(url.port) : 6379,
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  };
}

maybe('queue integration — enqueue → process round-trip', () => {
  const connection = connOptions();
  let queue: Queue;

  beforeAll(async () => {
    // Fail the suite here (not silently pass) if Redis is unreachable.
    queue = new Queue(TEST_QUEUE, { connection });
    await queue.waitUntilReady();
  });

  afterAll(async () => {
    await queue.close();
  });

  it('processes an enqueued job and surfaces its payload to the worker', async () => {
    await queue.drain(true);

    let worker: Worker | undefined;
    const processed = new Promise<string>((resolve, reject) => {
      worker = new Worker(
        TEST_QUEUE,
        async (job: Job) => {
          resolve((job.data as { value: string }).value);
        },
        { connection },
      );
      worker.on('error', reject);
    });

    await queue.add('echo', { value: 'тяватяка-ping' });
    await expect(processed).resolves.toBe('тяватяка-ping');

    await worker?.close();
    await queue.obliterate({ force: true });
  }, 20_000);
});
