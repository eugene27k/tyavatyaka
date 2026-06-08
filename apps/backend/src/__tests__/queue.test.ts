import { DEFAULT_JOB_OPTS, QUEUE_NAMES, shouldRouteToDeadLetter } from '../queue/queues';
import { JOB_NAMES, processors, runJob } from '../queue/processors';
import { getQueueConnectionOptions } from '../queue/connection';

describe('queue config', () => {
  it('defines the three queue names', () => {
    expect(QUEUE_NAMES.default).toBe('default');
    expect(QUEUE_NAMES.lowPriority).toBe('low-priority');
    expect(QUEUE_NAMES.deadLetter).toBe('dead-letter');
  });

  it('default job opts: 3 attempts + exponential backoff', () => {
    expect(DEFAULT_JOB_OPTS.attempts).toBe(3);
    expect(DEFAULT_JOB_OPTS.backoff).toEqual({ type: 'exponential', delay: 1000 });
  });
});

describe('shouldRouteToDeadLetter', () => {
  it('routes to DLQ once attempts are exhausted', () => {
    expect(shouldRouteToDeadLetter(3, 3)).toBe(true);
    expect(shouldRouteToDeadLetter(4, 3)).toBe(true);
  });

  it('does NOT route while retries remain', () => {
    expect(shouldRouteToDeadLetter(1, 3)).toBe(false);
    expect(shouldRouteToDeadLetter(2, 3)).toBe(false);
  });
});

describe('processor registry', () => {
  it('registers the health-check processor', () => {
    expect(processors[JOB_NAMES.healthCheck]).toBeDefined();
  });

  it('runJob throws on an unknown job name (→ retries → DLQ)', async () => {
    const fakeJob = { name: 'does-not-exist' } as never;
    await expect(runJob(fakeJob)).rejects.toThrow(/No processor registered/);
  });
});

describe('connection guard', () => {
  const original = process.env.REDIS_URL;
  afterEach(() => {
    if (original === undefined) {
      delete process.env.REDIS_URL;
    } else {
      process.env.REDIS_URL = original;
    }
  });

  it('returns undefined when REDIS_URL is unset (no crash)', () => {
    delete process.env.REDIS_URL;
    expect(getQueueConnectionOptions()).toBeUndefined();
  });

  it('parses REDIS_URL into connection options with maxRetriesPerRequest null', () => {
    process.env.REDIS_URL = 'redis://localhost:6379';
    const opts = getQueueConnectionOptions();
    expect(opts).toMatchObject({ host: 'localhost', port: 6379, maxRetriesPerRequest: null });
  });
});
