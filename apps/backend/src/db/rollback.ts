import 'dotenv/config';

import pg from 'pg';

import { loadEnv } from '../config/env';

/**
 * DEV-ONLY revert. Drizzle has no first-class down-migrations; the production
 * convention is forward-only, additive migrations. For local dev this drops all
 * app tables + the Drizzle journal so `db:migrate` can rebuild from scratch.
 *
 * NEVER run against a production database. Guarded against NODE_ENV=production.
 */
async function main(): Promise<void> {
  const env = loadEnv();
  if (env.NODE_ENV === 'production') {
    // eslint-disable-next-line no-console
    console.error('[rollback] refusing to run in production');
    process.exit(1);
  }
  const pool = new pg.Pool({ connectionString: env.DATABASE_URL, max: 1 });
  // eslint-disable-next-line no-console
  console.warn('[rollback] DEV-ONLY: dropping all app tables + Drizzle journal');
  await pool.query(
    'DROP TABLE IF EXISTS family_facts, messages, conversations, children, users CASCADE;',
  );
  await pool.query('DROP SCHEMA IF EXISTS drizzle CASCADE;');
  // eslint-disable-next-line no-console
  console.log('[rollback] done — run `db:migrate` to recreate');
  await pool.end();
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error('[rollback] failed', err);
  process.exit(1);
});
