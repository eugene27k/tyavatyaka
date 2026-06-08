import { getLogger } from '../../lib/logger';

/**
 * Example processor (AC #3). The `health-check` recurring job runs every 5 min
 * and logs a heartbeat — proof the worker + scheduler are alive. Real jobs
 * (memory extraction, GDPR export, anonymous cleanup, …) are their own stories.
 * Takes no job arg — the heartbeat ignores payload.
 */
export async function healthCheckProcessor(): Promise<void> {
  getLogger().info(
    { job: 'health-check', timestamp: new Date().toISOString() },
    'health-check tick',
  );
}
