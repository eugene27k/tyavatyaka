import type { Job } from 'bullmq';

import { healthCheckProcessor } from './healthCheck';

/** Job name → handler. Later stories register their processors here. */
export const JOB_NAMES = {
  healthCheck: 'health-check',
} as const;

export type JobName = (typeof JOB_NAMES)[keyof typeof JOB_NAMES];

export const processors: Record<string, (job: Job) => Promise<void>> = {
  [JOB_NAMES.healthCheck]: healthCheckProcessor,
};

/**
 * Route a job to its processor by name. Throws on an unknown job name so the
 * failure surfaces (retries → DLQ) rather than silently succeeding.
 */
export async function runJob(job: Job): Promise<void> {
  const processor = processors[job.name];
  if (!processor) {
    throw new Error(`No processor registered for job "${job.name}"`);
  }
  await processor(job);
}
