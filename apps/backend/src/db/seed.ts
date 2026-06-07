import 'dotenv/config';

import { closeDb, getDb } from './client';
import { familyFacts, users } from './schema';
import { makeDeterministicEmbedding } from './vector';

/**
 * Idempotent dev seed (run via `pnpm --filter backend db:seed`): upserts one
 * user + one family_fact (both on fixed UUIDs) with a deterministic 1536-dim
 * embedding. Non-destructive and safe to re-run — it leaves any other rows
 * untouched and conflicts are no-ops. NOT for production.
 */
const SEED_USER_ID = '00000000-0000-0000-0000-000000000001';
const SEED_FACT_ID = '00000000-0000-0000-0000-000000000002';

async function main(): Promise<void> {
  const db = getDb();
  try {
    await db.insert(users).values({ id: SEED_USER_ID }).onConflictDoNothing();

    const embedding = makeDeterministicEmbedding();
    await db
      .insert(familyFacts)
      .values({
        id: SEED_FACT_ID,
        userId: SEED_USER_ID,
        content: 'Seed fact: child sleeps best after a warm bath.',
        embedding,
      })
      .onConflictDoNothing();

    // eslint-disable-next-line no-console
    console.log(
      `[seed] upserted user ${SEED_USER_ID} + family_fact ${SEED_FACT_ID} ` +
        `(embedding dim=${embedding.length})`,
    );
  } finally {
    await closeDb();
  }
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error('[seed] failed', err);
  process.exit(1);
});
