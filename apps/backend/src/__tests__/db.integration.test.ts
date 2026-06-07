import { cosineDistance, sql } from 'drizzle-orm';

import { closeDb, getDb } from '../db/client';
import { familyFacts, users } from '../db/schema';
import { makeDeterministicEmbedding } from '../db/vector';

/**
 * Integration test (AC #7): proves pgvector cosine search end-to-end against a
 * real Postgres. Gated on RUN_DB_TESTS=1 so the default `pnpm test` (and CI
 * without a DB) stays green — the suite is `describe.skip`ped when the flag is
 * absent. Run explicitly with `pnpm --filter backend test:integration`.
 *
 * IMPORTANT: when RUN_DB_TESTS=1 is set the caller is explicitly opting in, so an
 * unreachable/misconfigured DB FAILS the suite (in beforeAll) rather than silently
 * passing with zero assertions — that false-green would hide pgvector/HNSW
 * regressions, the exact thing this test exists to catch.
 */
const shouldRun = process.env.RUN_DB_TESTS === '1';

const maybe = shouldRun ? describe : describe.skip;

maybe('db integration — pgvector cosine similarity', () => {
  beforeAll(async () => {
    // Opted in via RUN_DB_TESTS=1: a connection failure here fails the suite.
    const db = getDb();
    await db.execute(sql`SELECT 1`);
  });

  afterAll(async () => {
    await closeDb();
  });

  it('enables the vector extension and the HNSW index exists', async () => {
    const db = getDb();
    const ext = await db.execute(sql`SELECT extname FROM pg_extension WHERE extname = 'vector'`);
    expect(ext.rows.length).toBe(1);
    const idx = await db.execute(
      sql`SELECT indexname FROM pg_indexes WHERE indexname = 'family_facts_embedding_hnsw'`,
    );
    expect(idx.rows.length).toBe(1);
  });

  it('returns the seeded row as nearest by cosine distance (<=>)', async () => {
    const db = getDb();

    await db.execute(
      sql`TRUNCATE TABLE family_facts, messages, conversations, children, users RESTART IDENTITY CASCADE`,
    );
    const insertedUsers = await db.insert(users).values({}).returning();
    const user = insertedUsers[0];
    expect(user).toBeDefined();

    const target = makeDeterministicEmbedding(1536, 1);
    const distractor = makeDeterministicEmbedding(1536, 7);
    const rows = await db
      .insert(familyFacts)
      .values([
        { userId: user!.id, content: 'target fact', embedding: target },
        { userId: user!.id, content: 'distractor fact', embedding: distractor },
      ])
      .returning({ id: familyFacts.id });
    const targetId = rows[0]!.id;

    const nearest = await db
      .select({ id: familyFacts.id })
      .from(familyFacts)
      .orderBy(cosineDistance(familyFacts.embedding, target))
      .limit(1);

    expect(nearest.length).toBe(1);
    expect(nearest[0]!.id).toBe(targetId);
  });
});
