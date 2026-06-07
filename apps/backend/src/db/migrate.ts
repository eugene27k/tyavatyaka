import 'dotenv/config';

import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';

import { loadEnv } from '../config/env';

/**
 * Apply all pending migrations from ./drizzle (run via `pnpm --filter backend db:migrate`).
 * Uses Drizzle's official node-postgres migrator (tracks applied migrations in the
 * `drizzle.__drizzle_migrations` table). Forward-only; see rollback.ts for the
 * dev-only revert. Exits non-zero on failure so CI/scripts can detect it.
 */
async function main(): Promise<void> {
  const env = loadEnv();
  const pool = new pg.Pool({ connectionString: env.DATABASE_URL, max: 1 });
  const db = drizzle(pool);
  try {
    // eslint-disable-next-line no-console
    console.log('[migrate] applying migrations from ./drizzle ...');
    await migrate(db, { migrationsFolder: './drizzle' });
    // eslint-disable-next-line no-console
    console.log('[migrate] done');
  } finally {
    await pool.end();
  }
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error('[migrate] failed', err);
  process.exit(1);
});
