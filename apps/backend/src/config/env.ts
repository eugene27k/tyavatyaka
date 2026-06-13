import { z } from 'zod';

/**
 * Environment schema for the Тяватяка backend (API gateway).
 *
 * Validated at boot — invalid/missing required vars fail fast with a clear
 * message rather than surfacing as confusing runtime errors later.
 */
// Local docker-compose Postgres. Host port 5433 (compose maps 5433->container
// 5432) to avoid colliding with a native PostgreSQL on the default 5432.
const LOCAL_DATABASE_URL = 'postgres://tyavatyaka:tyavatyaka_dev@localhost:5433/tyavatyaka';

const EnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().max(65535).default(3000),
    HOST: z.string().min(1).default('0.0.0.0'),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .default('info'),
    // CORS allow-list. `*` reflects any origin (fine for the no-auth scaffold);
    // production should set an explicit comma-separated list of origins. Parsed
    // in app.ts. (AC #7 / hardening — env-driven, tightened before auth in E1-S3.)
    CORS_ORIGIN: z.string().min(1).default('*'),
    // Database (E0-S3, AC #8 option b). Required (fail-fast) in production/any
    // non-local env; defaults to the local docker Postgres ONLY for development
    // and test, so `pnpm dev` + unit tests work with zero config.
    DATABASE_URL: z.string().min(1).optional(),
    DB_POOL_MAX: z.coerce.number().int().positive().max(100).default(20),
    // Redis (E0-S6). Optional here: when set, the rate-limiter uses a shared
    // Redis store (correct across instances); when unset, an in-memory store
    // (per-instance) is used. Full BullMQ/cron wiring lands in E0-S6.
    REDIS_URL: z.string().min(1).optional(),
    // JWT signing secret (E1-S3). Required (fail-fast) outside development/test;
    // a fixed dev default lets local auth work with zero config. NEVER use the
    // dev default in production — the transform enforces this.
    JWT_SECRET: z.string().min(1).optional(),
    // LLM provider keys (E2-S6 Gemini primary, E2-S7 GPT-4o-mini fallback). Both
    // OPTIONAL: with neither set the chat uses the deterministic mock provider, so
    // the app runs with zero config. Paste a key here to enable the real AI —
    // `getAiProvider` picks it up automatically, no code change. Models are
    // overridable for cost/version control.
    GEMINI_API_KEY: z.string().min(1).optional(),
    GEMINI_MODEL: z.string().min(1).default('gemini-2.5-flash'),
    OPENAI_API_KEY: z.string().min(1).optional(),
    OPENAI_MODEL: z.string().min(1).default('gpt-4o-mini'),
  })
  .transform((env, ctx) => {
    const isLocalEnv = env.NODE_ENV === 'development' || env.NODE_ENV === 'test';
    const databaseUrl = env.DATABASE_URL ?? (isLocalEnv ? LOCAL_DATABASE_URL : undefined);
    if (!databaseUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['DATABASE_URL'],
        message: 'DATABASE_URL is required when NODE_ENV is not development or test',
      });
      return z.NEVER;
    }
    const jwtSecret =
      env.JWT_SECRET ?? (isLocalEnv ? 'dev-insecure-jwt-secret-not-for-prod' : undefined);
    if (!jwtSecret) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['JWT_SECRET'],
        message: 'JWT_SECRET is required when NODE_ENV is not development or test',
      });
      return z.NEVER;
    }
    return { ...env, DATABASE_URL: databaseUrl, JWT_SECRET: jwtSecret };
  });

export type Env = z.infer<typeof EnvSchema>;

/**
 * Parse + validate environment. Pass an explicit source in tests; defaults to
 * `process.env` in production.
 *
 * @throws Error with a human-readable list of issues when validation fails.
 */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = EnvSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }
  return parsed.data;
}

/**
 * Parse CORS_ORIGIN into the value @fastify/cors expects:
 * `'*'` → `true` (reflect any origin); otherwise a string[] allow-list.
 */
export function parseCorsOrigin(value: string): true | string[] {
  if (value.trim() === '*') {
    return true;
  }
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}
