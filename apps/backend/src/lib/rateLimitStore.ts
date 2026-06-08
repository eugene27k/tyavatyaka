import Redis from 'ioredis';

import type { Env } from '../config/env';

/**
 * Optional shared Redis client for the rate-limiter.
 *
 * When `REDIS_URL` is set, `@fastify/rate-limit` uses a Redis-backed store so
 * the limit is enforced correctly across multiple instances (architecture
 * §4.2). When unset (e.g. unit tests, minimal local dev), the limiter falls
 * back to its in-process store — fine for a single instance.
 *
 * Full Redis/BullMQ/cron wiring lands in E0-S6; this is the minimal client the
 * limiter needs, pulled forward during the E0-S2 hardening pass.
 */
let client: Redis | undefined;

export function getRateLimitRedis(env: Env): Redis | undefined {
  if (!env.REDIS_URL) {
    return undefined;
  }
  if (!client) {
    client = new Redis(env.REDIS_URL, {
      // Recommended by @fastify/rate-limit so limit checks fail open (allow)
      // rather than erroring if Redis is briefly unreachable.
      connectTimeout: 500,
      maxRetriesPerRequest: 1,
      // Namespced keys keep the rate-limit data separable from future BullMQ use.
      keyPrefix: 'rl:',
    });
  }
  return client;
}

export async function closeRateLimitRedis(): Promise<void> {
  if (client) {
    await client.quit();
    client = undefined;
  }
}
