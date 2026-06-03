import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';

import { loadEnv } from '../config/env';

import * as schema from './schema';

/**
 * Shared DB access: a single `pg` connection Pool (max from `DB_POOL_MAX`,
 * Architecture §6.2) wrapped by Drizzle. Lazy singleton — never open a
 * connection per request/query. Call `closeDb()` on graceful shutdown + in tests.
 */
let pool: pg.Pool | undefined;
let db: NodePgDatabase<typeof schema> | undefined;

export function getDb(): NodePgDatabase<typeof schema> {
  if (!db) {
    const env = loadEnv();
    pool = new pg.Pool({ connectionString: env.DATABASE_URL, max: env.DB_POOL_MAX });
    db = drizzle(pool, { schema });
  }
  return db;
}

export async function closeDb(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = undefined;
    db = undefined;
  }
}
