import { Queue, type JobsOptions } from 'bullmq';

import { getLogger } from '../lib/logger';

import { getQueueConnectionOptions } from './connection';

/** Queue names — the single source of truth (string-typed so tests can assert them). */
export const QUEUE_NAMES = {
  default: 'default',
  lowPriority: 'low-priority',
  deadLetter: 'dead-letter',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];

/**
 * Default job options applied to every enqueue (AC #4).
 *
 * 3 attempts with exponential backoff. BullMQ's exponential is
 * `delay * 2^(attemptsMade-1)` → with delay=1000 that's ~1s, 2s, 4s. The epic
 * names "1s/5s/30s" as the *intent*; the exact curve can become a custom
 * `settings.backoffStrategy` in a later story if the precise schedule matters.
 * `removeOnComplete`/`removeOnFail` keep Redis from growing unbounded.
 */
export const DEFAULT_JOB_OPTS: JobsOptions = {
  attempts: 3,
  backoff: { type: 'exponential', delay: 1000 },
  removeOnComplete: { count: 1000 },
  removeOnFail: { count: 5000 },
};

/**
 * Whether a failed job has exhausted its retries and should go to the DLQ.
 * Pure + unit-testable (the core of AC #5) — no Redis needed to verify the rule.
 */
export function shouldRouteToDeadLetter(attemptsMade: number, maxAttempts: number): boolean {
  return attemptsMade >= maxAttempts;
}

/** Lazily-created queue singletons (only when REDIS_URL is set). */
const queues = new Map<QueueName, Queue>();

function getOrCreateQueue(name: QueueName): Queue | undefined {
  const connection = getQueueConnectionOptions();
  if (!connection) {
    return undefined;
  }
  let queue = queues.get(name);
  if (!queue) {
    queue = new Queue(name, { connection, defaultJobOptions: DEFAULT_JOB_OPTS });
    // A Queue's connection emits 'error' on Redis trouble; an EventEmitter with
    // no 'error' listener throws and crashes the process (review E0-S6 M3).
    queue.on('error', (err) => {
      getLogger().error({ err: err.message, queue: name }, 'queue error');
    });
    queues.set(name, queue);
  }
  return queue;
}

export function getDefaultQueue(): Queue | undefined {
  return getOrCreateQueue(QUEUE_NAMES.default);
}

export function getLowPriorityQueue(): Queue | undefined {
  return getOrCreateQueue(QUEUE_NAMES.lowPriority);
}

export function getDeadLetterQueue(): Queue | undefined {
  return getOrCreateQueue(QUEUE_NAMES.deadLetter);
}

export async function closeQueues(): Promise<void> {
  for (const queue of queues.values()) {
    await queue.close();
  }
  queues.clear();
}
