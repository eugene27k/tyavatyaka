import { scoreTemperament, type TemperamentTag } from '@/lib/temperament';

const T = (xs: TemperamentTag[]): TemperamentTag[] => xs;

describe('scoreTemperament (E1-S9 / E9-S1)', () => {
  it('ranks tags by frequency, most-frequent first', () => {
    const answers = [T(['sensitive']), T(['sensitive']), T(['high-energy']), T(['slow-to-warm'])];
    expect(scoreTemperament(answers)).toEqual(['sensitive', 'high-energy', 'slow-to-warm']);
  });

  it('returns at most 5 tags for a full quiz', () => {
    const answers = [
      T(['high-energy']),
      T(['sensitive']),
      T(['slow-to-warm']),
      T(['regular-routine']),
      T(['intense-reactions']),
      T(['easy-adaptation']),
      T(['high-energy']),
      T(['sensitive']),
    ];
    const result = scoreTemperament(answers);
    expect(result).toHaveLength(5);
    expect(result.slice(0, 2)).toEqual(['high-energy', 'sensitive']); // the two repeats lead
  });

  it('caps at 2 tags when ≥3 questions are skipped (incomplete quiz)', () => {
    const answers = [
      T(['high-energy']),
      T(['sensitive']),
      T(['slow-to-warm']),
      T([]), // skip
      T([]), // skip
      T([]), // skip
    ];
    expect(scoreTemperament(answers)).toHaveLength(2);
  });

  it('returns an empty array when every question is skipped', () => {
    expect(scoreTemperament([T([]), T([]), T([])])).toEqual([]);
  });

  it('breaks frequency ties using canonical tag order', () => {
    // easy-adaptation comes last in canonical order; high-energy first.
    const answers = [T(['easy-adaptation']), T(['high-energy'])];
    expect(scoreTemperament(answers)).toEqual(['high-energy', 'easy-adaptation']);
  });
});
