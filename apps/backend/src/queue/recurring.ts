import type { Queue } from 'bullmq';

import { JOB_NAMES } from './processors';

/**
 * Repeatable (cron) job definitions (AC #3). BullMQ dedupes repeatables by
 * name+pattern, so calling this on every worker boot is idempotent.
 */
const RECURRING = [
  {
    name: JOB_NAMES.healthCheck,
    pattern: '*/5 * * * *', // every 5 minutes
  },
] as const;

export async function registerRecurringJobs(queue: Queue): Promise<void> {
  for (const job of RECURRING) {
    await queue.add(job.name, {}, { repeat: { pattern: job.pattern } });
  }
}
