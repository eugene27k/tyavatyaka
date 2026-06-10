import { Redis, type RedisOptions } from 'ioredis';

import { loadEnv } from '../config/env';

/**
 * BullMQ Redis connection options derived from `REDIS_URL`.
 *
 * We hand BullMQ a plain OPTIONS object (not a live ioredis instance): passing
 * an instance trips a dual-`ioredis`-copy type clash under
 * `exactOptionalPropertyTypes` (BullMQ's bundled ioredis vs the app's copy are
 * nominally distinct). To still get CORRECT parsing of `rediss://` TLS,
 * percent-encoded credentials, IPv6 hosts and the `/db` path — which a
 * hand-rolled `new URL()` parser got wrong (review E0-S6 F1/F2/F3) — we let
 * ioredis parse the URL via a throwaway, never-connected instance
 * (`lazyConnect`, immediately disconnected) and lift its resolved `.options`.
 *
 * BullMQ REQUIRES `maxRetriesPerRequest: null` (it manages blocking commands).
 * Returns `undefined` when `REDIS_URL` is unset — callers guard.
 */
export function getQueueConnectionOptions(): RedisOptions | undefined {
  const env = loadEnv();
  if (!env.REDIS_URL) {
    return undefined;
  }
  // Throwaway parser: ioredis fully resolves host/port/tls/username/password/db
  // from the URL string. We never connect it.
  const parser = new Redis(env.REDIS_URL, { lazyConnect: true });
  const parsed = parser.options;
  parser.disconnect();

  // Build conditionally — exactOptionalPropertyTypes forbids assigning
  // `undefined` to optional fields, so only set what ioredis resolved.
  const options: RedisOptions = {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  };
  if (parsed.host) {
    options.host = parsed.host;
  }
  if (parsed.port !== undefined) {
    options.port = parsed.port;
  }
  if (parsed.db !== undefined) {
    options.db = parsed.db;
  }
  if (parsed.username) {
    options.username = parsed.username;
  }
  if (parsed.password) {
    options.password = parsed.password;
  }
  if (parsed.tls) {
    options.tls = parsed.tls;
  }
  return options;
}
