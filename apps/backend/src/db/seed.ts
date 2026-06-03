import 'dotenv/config';

import { sql } from 'drizzle-orm';

import { closeDb, getDb } from './client';
import { familyFacts, users } from './schema';
import { makeDeterministicEmbedding } from './vector';

/**
 * Idempotent dev seed (run via `pnpm --filter backend db:seed`): truncates the
 * app tables, then inserts one user + one family_fact with a deterministic
 * 1536-dim embedding. Safe to re-run. NOT for production.
 */
async function main(): Promise<void> {
  const db = getDb();
  await db.execute(
    sql`TRUNCATE TABLE family_facts, messages, conversations, children, users RESTART IDENTITY CASCADE`,
  );
  const inserted = await db.insert(users).values({}).returning();
  const user = inserted[0];
  if (!user) {
    throw new Error('[seed] failed to insert seed user');
  }
  await db.insert(familyFacts).values({
    userId: user.id,
    content: 'Seed fact: child sleeps best after a warm bath.',
    embedding: makeDeterministicEmbedding(),
  });
  // eslint-disable-next-line no-console
  console.log(`[seed] inserted user ${user.id} + 1 family_fact`);
  await closeDb();
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error('[seed] failed', err);
  process.exit(1);
});
