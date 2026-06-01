import { z } from 'zod';

/**
 * Environment schema for the Тяватяка backend (API gateway).
 *
 * Validated at boot — invalid/missing required vars fail fast with a clear
 * message rather than surfacing as confusing runtime errors later. Extra env
 * vars (e.g. DATABASE_URL added in E0-S3) are ignored here until a story adds
 * them to the schema.
 */
const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().max(65535).default(3000),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .default('info'),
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
