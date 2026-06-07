import 'dotenv/config';

import pg from 'pg';

import { loadEnv } from '../config/env';

/**
 * DEV-ONLY revert. Drizzle has no first-class down-migrations; the production
 * convention is forward-only, additive migrations. For local dev this drops all
 * app tables + the Drizzle journal so `db:migrate` can rebuild from scratch.
 *
 * NEVER run against a production database. Allowed ONLY when NODE_ENV is
 * development or test; any other value (production, staging, empty) is refused.
 */
async function main(): Promise<void> {
  const env = loadEnv();
  // Dev-only: allow ONLY development/test. Any other value (production, staging,
  // empty/unknown) is refused so a misconfigured env can never drop tables.
  if (env.NODE_ENV !== 'development' && env.NODE_ENV !== 'test') {
    // eslint-disable-next-line no-console
    console.error(
      `[rollback] refusing to run with NODE_ENV=${env.NODE_ENV} (development/test only)`,
    );
    process.exit(1);
  }
  const pool = new pg.Pool({ connectionString: env.DATABASE_URL, max: 1 });
  try {
    // eslint-disable-next-line no-console
    console.warn('[rollback] DEV-ONLY: dropping all app tables + Drizzle journal');
    await pool.query(
      'DROP TABLE IF EXISTS family_facts, messages, conversations, children, users CASCADE;',
    );
    await pool.query('DROP SCHEMA IF EXISTS drizzle CASCADE;');
    // eslint-disable-next-line no-console
    console.log('[rollback] done — run `db:migrate` to recreate');
  } finally {
    await pool.end();
  }
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error('[rollback] failed', err);
  process.exit(1);
});
