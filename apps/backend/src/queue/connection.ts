import type { RedisOptions } from 'bullmq';

import { loadEnv } from '../config/env';

/**
 * BullMQ Redis connection options parsed from `REDIS_URL`.
 *
 * We hand BullMQ a plain OPTIONS object (not a pre-built ioredis instance) so it
 * creates + owns its client. This avoids the dual-`ioredis`-copy type clash
 * (BullMQ bundles its own ioredis; passing an instance from the app's copy fails
 * `exactOptionalPropertyTypes`) and is the pattern BullMQ documents.
 *
 * BullMQ REQUIRES `maxRetriesPerRequest: null` (it manages blocking commands
 * itself). Returns `undefined` when `REDIS_URL` is unset — callers guard.
 */
export function getQueueConnectionOptions(): RedisOptions | undefined {
  const env = loadEnv();
  if (!env.REDIS_URL) {
    return undefined;
  }
  const url = new URL(env.REDIS_URL);
  const options: RedisOptions = {
    host: url.hostname,
    port: url.port ? Number(url.port) : 6379,
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  };
  if (url.username) {
    options.username = url.username;
  }
  if (url.password) {
    options.password = url.password;
  }
  // redis://host:port/<db>
  const dbPath = url.pathname.replace(/^\//, '');
  if (dbPath) {
    options.db = Number(dbPath);
  }
  return options;
}
