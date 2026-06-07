import { z } from 'zod';

/**
 * Environment schema for the Тяватяка backend (API gateway).
 *
 * Validated at boot — invalid/missing required vars fail fast with a clear
 * message rather than surfacing as confusing runtime errors later. Extra env
 * vars (e.g. DATABASE_URL added in E0-S3) are ignored here until a story adds
 * them to the schema.
 */
// Local docker-compose Postgres. Host port 5433 (compose maps 5433->container
// 5432) to avoid colliding with a native PostgreSQL on the default 5432.
const LOCAL_DATABASE_URL = 'postgres://tyavatyaka:tyavatyaka_dev@localhost:5433/tyavatyaka';

const EnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().max(65535).default(3000),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .default('info'),
    // Database (E0-S3, AC #8 option b). Required (fail-fast) in production/any
    // non-local env; defaults to the local docker Postgres ONLY for development
    // and test, so `pnpm dev` + unit tests work with zero config. Non-empty when
    // provided. The local default is resolved in the transform below.
    DATABASE_URL: z.string().min(1).optional(),
    DB_POOL_MAX: z.coerce.number().int().positive().max(100).default(20),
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
    return { ...env, DATABASE_URL: databaseUrl };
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
