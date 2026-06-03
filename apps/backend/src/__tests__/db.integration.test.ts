import { cosineDistance, sql } from 'drizzle-orm';
import pg from 'pg';

import { loadEnv } from '../config/env';
import { closeDb, getDb } from '../db/client';
import { familyFacts, users } from '../db/schema';
import { makeDeterministicEmbedding } from '../db/vector';

/**
 * Integration test (AC #7): proves pgvector cosine search end-to-end against a
 * real Postgres. Gated on RUN_DB_TESTS=1 AND a reachable DATABASE_URL, so the
 * default `pnpm test` (and CI without a DB) stays green. Run explicitly with
 * `pnpm --filter backend test:integration` (Docker compose Postgres up).
 */
const shouldRun = process.env.RUN_DB_TESTS === '1';

async function dbReachable(): Promise<boolean> {
  const env = loadEnv();
  const probe = new pg.Pool({
    connectionString: env.DATABASE_URL,
    max: 1,
    connectionTimeoutMillis: 2000,
  });
  try {
    await probe.query('SELECT 1');
    return true;
  } catch {
    return false;
  } finally {
    await probe.end();
  }
}

const maybe = shouldRun ? describe : describe.skip;

maybe('db integration — pgvector cosine similarity', () => {
  let reachable = false;

  beforeAll(async () => {
    reachable = await dbReachable();
    if (!reachable) {
      // eslint-disable-next-line no-console
      console.warn('[integration] DATABASE_URL unreachable — skipping DB assertions');
    }
  });

  afterAll(async () => {
    await closeDb();
  });

  it('enables the vector extension and the HNSW index exists', async () => {
    if (!reachable) return;
    const db = getDb();
    const ext = await db.execute(sql`SELECT extname FROM pg_extension WHERE extname = 'vector'`);
    expect(ext.rows.length).toBe(1);
    const idx = await db.execute(
      sql`SELECT indexname FROM pg_indexes WHERE indexname = 'family_facts_embedding_hnsw'`,
    );
    expect(idx.rows.length).toBe(1);
  });

  it('returns the seeded row as nearest by cosine distance (<=>)', async () => {
    if (!reachable) return;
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
