import { index, pgTable, text, timestamp, uuid, vector } from 'drizzle-orm/pg-core';

import { users } from './users';

/**
 * family_facts — the vector-search foundation for persistent family memory
 * (E3, the moat — DEC-025). Minimal here: the atomic fact text + its embedding +
 * owner. E3 adds category, recency weighting, per-category TTL, superseded_by.
 *
 * `embedding vector(1536)` — OpenAI text-embedding-3-small dimensions (DEC-023).
 * HNSW index with cosine ops, m=16 / ef_construction=64 (DEC-024). The `vector`
 * extension is enabled by the 0000 extension migration that drizzle-kit runs
 * before this table (see Dev Notes); the column + HNSW index are emitted by the
 * generated migration from this schema.
 */
export const familyFacts = pgTable(
  'family_facts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    content: text('content').notNull(),
    embedding: vector('embedding', { dimensions: 1536 }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('family_facts_embedding_hnsw')
      .using('hnsw', table.embedding.op('vector_cosine_ops'))
      .with({ m: 16, ef_construction: 64 }),
  ],
);
