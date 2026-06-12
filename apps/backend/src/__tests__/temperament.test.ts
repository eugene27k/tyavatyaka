import { TEMPERAMENT_TAGS, validateTemperamentTags } from '../users/temperament';

describe('validateTemperamentTags (E1-S9 / E9)', () => {
  it('accepts a typical 3-tag result', () => {
    const r = validateTemperamentTags({
      temperament_tags: ['high-energy', 'sensitive', 'slow-to-warm'],
    });
    expect(r).toEqual({ ok: true, value: ['high-energy', 'sensitive', 'slow-to-warm'] });
  });

  it('accepts an empty array (quiz fully skipped)', () => {
    expect(validateTemperamentTags({ temperament_tags: [] })).toEqual({ ok: true, value: [] });
  });

  it('accepts all six tags', () => {
    const r = validateTemperamentTags({ temperament_tags: [...TEMPERAMENT_TAGS] });
    expect(r.ok).toBe(true);
  });

  it('de-duplicates while preserving order', () => {
    const r = validateTemperamentTags({
      temperament_tags: ['sensitive', 'sensitive', 'high-energy'],
    });
    expect(r).toEqual({ ok: true, value: ['sensitive', 'high-energy'] });
  });

  it('rejects an unknown tag', () => {
    expect(validateTemperamentTags({ temperament_tags: ['high-energy', 'genius'] }).ok).toBe(false);
  });

  it('rejects a non-array', () => {
    expect(validateTemperamentTags({ temperament_tags: 'sensitive' }).ok).toBe(false);
  });

  it('rejects a missing field / non-object body', () => {
    expect(validateTemperamentTags({}).ok).toBe(false);
    expect(validateTemperamentTags(null).ok).toBe(false);
  });
});
