import 'dotenv/config';

import { Worker, type Job } from 'bullmq';

import { loadEnv } from '../config/env';
import { getLogger } from '../lib/logger';

import { getQueueConnectionOptions } from './connection';
import { runJob } from './processors';
import { registerRecurringJobs } from './recurring';
import {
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
    process.exit(1);
  }

  const deadLetter = getDeadLetterQueue();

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
      if (!job) {
        return;
      }
      log.warn({ jobId: job.id, name: job.name, err: err.message }, 'job failed');
      const maxAttempts = job.opts.attempts ?? 1;
      if (deadLetter && shouldRouteToDeadLetter(job.attemptsMade, maxAttempts)) {
        void deadLetter.add('dead-letter', {
          originalQueue: job.queueName,
          name: job.name,
          data: job.data as unknown,
          failedReason: err.message,
          failedAt: new Date().toISOString(),
        });
        log.error({ jobId: job.id, name: job.name }, 'job exhausted retries → dead-letter');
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
