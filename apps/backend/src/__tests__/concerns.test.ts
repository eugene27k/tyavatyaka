import { CONCERNS, validateConcerns } from '../users/concerns';

describe('validateConcerns (E1-S7)', () => {
  it('accepts a single valid concern', () => {
    const r = validateConcerns({ initial_concerns: ['sleep'] });
    expect(r).toEqual({ ok: true, value: ['sleep'] });
  });

  it('accepts all nine concerns', () => {
    const r = validateConcerns({ initial_concerns: [...CONCERNS] });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toHaveLength(9);
  });

  it('de-duplicates while preserving order', () => {
    const r = validateConcerns({ initial_concerns: ['sleep', 'sleep', 'emotions'] });
    expect(r).toEqual({ ok: true, value: ['sleep', 'emotions'] });
  });

  it('rejects an empty selection (min 1)', () => {
    const r = validateConcerns({ initial_concerns: [] });
    expect(r.ok).toBe(false);
  });

  it('rejects an unknown tag', () => {
    const r = validateConcerns({ initial_concerns: ['sleep', 'aliens'] });
    expect(r.ok).toBe(false);
  });

  it('rejects a non-array initial_concerns', () => {
    expect(validateConcerns({ initial_concerns: 'sleep' }).ok).toBe(false);
  });

  it('rejects a missing field / non-object body', () => {
    expect(validateConcerns({}).ok).toBe(false);
    expect(validateConcerns(null).ok).toBe(false);
  });

  it('tags both special-handling concerns are valid (war_safety, emotions)', () => {
    expect(validateConcerns({ initial_concerns: ['war_safety', 'emotions'] }).ok).toBe(true);
  });
});
