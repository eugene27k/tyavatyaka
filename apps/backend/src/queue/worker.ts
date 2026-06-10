import 'dotenv/config';

import { Worker, type Job } from 'bullmq';

import { loadEnv } from '../config/env';
import { getLogger } from '../lib/logger';

import { getQueueConnectionOptions } from './connection';
import { runJob } from './processors';
import { registerRecurringJobs } from './recurring';
import {
  DEFAULT_JOB_OPTS,
  QUEUE_NAMES,
  closeQueues,
  getDeadLetterQueue,
  getDefaultQueue,
  shouldRouteToDeadLetter,
} from './queues';

/**
 * BullMQ worker process (AC #6). Runs SEPARATELY from the API (`server.ts`) —
 * its own process, and its own ECS service later (E0-S5). The API enqueues;
 * this consumes `default` + `low-priority`, routing exhausted jobs to the DLQ
 * (AC #5) and registering the recurring health-check (AC #3).
 */
async function main(): Promise<void> {
  const log = getLogger();
  const env = loadEnv();
  const connection = getQueueConnectionOptions();

  if (!connection) {
    log.error('REDIS_URL is not set — worker cannot start. Set REDIS_URL and retry.');
    // `return process.exit(1)` (process.exit returns `never`) makes TS narrow
    // `connection` to non-undefined below and guarantees no fall-through.
    return process.exit(1);
  }

  const deadLetter = getDeadLetterQueue();
  const defaultMaxAttempts = DEFAULT_JOB_OPTS.attempts ?? 1;

  // One Worker per consumed queue; both share the job router + DLQ handler.
  const workers = [QUEUE_NAMES.default, QUEUE_NAMES.lowPriority].map(
    (queueName) =>
      new Worker(queueName, async (job: Job) => runJob(job), {
        connection,
        concurrency: 5,
      }),
  );

  for (const worker of workers) {
    worker.on('failed', (job, err) => {
      // Defensive: BullMQ can surface non-Error values; never let the handler
      // itself throw (an uncaught throw in a 'failed' listener crashes the proc).
      try {
        if (!job) {
          return;
        }
        const reason = err instanceof Error ? err.message : String(err);
        log.warn({ jobId: job.id, name: job.name, err: reason }, 'job failed');
        const maxAttempts = job.opts.attempts ?? defaultMaxAttempts;
        if (deadLetter && shouldRouteToDeadLetter(job.attemptsMade, maxAttempts)) {
          // Fire-and-forget would swallow a rejected DLQ write (lost failure
          // record under the exact Redis instability that produces it — review
          // E0-S6 C1/F4). Catch + log so the loss is at least observable.
          deadLetter
            .add('dead-letter', {
              originalQueue: job.queueName,
              name: job.name,
              data: job.data as unknown,
              failedReason: reason,
              failedAt: new Date().toISOString(),
            })
            .then(() =>
              log.error({ jobId: job.id, name: job.name }, 'job exhausted retries → dead-letter'),
            )
            .catch((dlqErr: unknown) =>
              log.error(
                {
                  jobId: job.id,
                  name: job.name,
                  err: dlqErr instanceof Error ? dlqErr.message : String(dlqErr),
                },
                'FAILED to write dead-letter record — failure payload lost',
              ),
            );
        }
      } catch (handlerErr: unknown) {
        log.error(
          { err: handlerErr instanceof Error ? handlerErr.message : String(handlerErr) },
          'error inside failed-handler',
        );
      }
    });

    worker.on('error', (err) => {
      log.error({ err: err.message }, 'worker error');
    });
  }

  // Register recurring jobs on the default queue.
  const defaultQueue = getDefaultQueue();
  if (defaultQueue) {
    await registerRecurringJobs(defaultQueue);
  }

  log.info(
    { env: env.NODE_ENV, queues: [QUEUE_NAMES.default, QUEUE_NAMES.lowPriority] },
    'worker started',
  );

  let closing = false;
  const shutdown = async (signal: string): Promise<void> => {
    if (closing) {
      return;
    }
    closing = true;
    log.info({ signal }, 'worker shutting down');

    const watchdog = setTimeout(() => {
      log.error('worker shutdown timed out — forcing exit');
      process.exit(1);
    }, 10_000);
    watchdog.unref();

    try {
      await Promise.all(workers.map((w) => w.close()));
      await closeQueues();
      clearTimeout(watchdog);
      process.exit(0);
    } catch (err) {
      log.error({ err }, 'error during worker shutdown');
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

// Side-effect-free on import (tests import the queue modules, not this entrypoint).
if (require.main === module) {
  void main();
}
