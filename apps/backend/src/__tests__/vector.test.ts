import { makeDeterministicEmbedding, toVectorLiteral } from '../db/vector';

describe('vector helpers', () => {
  it('toVectorLiteral formats a pgvector literal', () => {
    expect(toVectorLiteral([1, 2, 3])).toBe('[1,2,3]');
  });

  it('toVectorLiteral handles an empty vector', () => {
    expect(toVectorLiteral([])).toBe('[]');
  });

  it('makeDeterministicEmbedding returns the requested dimension', () => {
    expect(makeDeterministicEmbedding(1536)).toHaveLength(1536);
  });

  it('makeDeterministicEmbedding is deterministic for the same seed', () => {
    expect(makeDeterministicEmbedding(8, 1)).toEqual(makeDeterministicEmbedding(8, 1));
  });

  it('makeDeterministicEmbedding differs for different seeds', () => {
    expect(makeDeterministicEmbedding(8, 1)).not.toEqual(makeDeterministicEmbedding(8, 2));
  });
});
