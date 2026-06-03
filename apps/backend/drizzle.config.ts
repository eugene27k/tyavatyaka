import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

/**
 * drizzle-kit config. `db:generate` diffs the schema (src/db/schema) and writes
 * SQL migrations to ./drizzle. The relational tables, the vector(1536) column,
 * and the HNSW index are all emitted from the Drizzle schema into 0001_init.sql.
 * Only `CREATE EXTENSION vector` is hand-authored, as the 0000 custom migration
 * that runs first (the extension must exist before the vector column).
 */
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema/index.ts',
  out: './drizzle',
  dbCredentials: {
    url:
      process.env.DATABASE_URL ?? 'postgres://tyavatyaka:tyavatyaka_dev@localhost:5433/tyavatyaka',
  },
});
