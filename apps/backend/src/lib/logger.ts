import pino, { type Logger, type LoggerOptions } from 'pino';

import { loadEnv, type Env } from '../config/env';

/**
 * Pino logger options for Fastify.
 *
 * - PII-redaction scaffold (architecture §7.5): auth headers, cookies, tokens,
 *   passwords, emails, phones, cards, addresses are censored. The full PII
 *   pipeline is a later story; this is the baseline so secrets never hit logs.
 * - Pretty transport only in development; structured JSON everywhere else.
 * - The request_id is attached by Fastify via `requestIdLogLabel` (see app.ts),
 *   so every per-request log line carries it automatically.
 */
export function loggerOptions(env: Env): LoggerOptions {
  const base: LoggerOptions = {
    level: env.LOG_LEVEL,
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        '*.password',
        '*.token',
        '*.access_token',
        '*.refresh_token',
        '*.email',
        '*.phone',
        '*.card',
        '*.address',
      ],
      censor: '[REDACTED]',
    },
  };

  if (env.NODE_ENV === 'development') {
    return {
      ...base,
      transport: {
        target: 'pino-pretty',
        options: { translateTime: 'HH:MM:ss Z', ignore: 'pid,hostname' },
      },
    };
  }

  return base;
}

/**
 * Standalone Pino logger for non-Fastify contexts (the BullMQ worker process,
 * migrate/seed scripts). Lazy singleton sharing the same options as the API.
 */
let standalone: Logger | undefined;

export function getLogger(): Logger {
  if (!standalone) {
    standalone = pino(loggerOptions(loadEnv()));
  }
  return standalone;
}
