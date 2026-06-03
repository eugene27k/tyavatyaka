/**
 * pgvector helpers.
 *
 * pgvector accepts a vector as the literal string `'[0.1,0.2,...]'`. Drizzle's
 * `vector` column type serializes `number[]` for us on insert/select, but the
 * literal helper is here for raw-SQL paths and tests.
 */
export function toVectorLiteral(vec: number[]): string {
  return `[${vec.join(',')}]`;
}

/**
 * Deterministic embedding generator for seeds + tests. NOT random — the same
 * (dimensions, seed) always returns the same vector, so cosine-similarity tests
 * are reproducible. Real embeddings come from OpenAI text-embedding-3-small (E3).
 */
export function makeDeterministicEmbedding(dimensions = 1536, seed = 1): number[] {
  const out: number[] = new Array<number>(dimensions);
  for (let i = 0; i < dimensions; i += 1) {
    out[i] = Math.sin((i + 1) * seed * 0.001);
  }
  return out;
}
