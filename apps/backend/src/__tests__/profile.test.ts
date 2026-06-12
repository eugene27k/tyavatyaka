import { AGE_GROUPS, validateProfileUpdate } from '../users/profile';

describe('validateProfileUpdate (E1-S5)', () => {
  it('accepts a full valid profile and normalizes (trims) the name', () => {
    const r = validateProfileUpdate({
      display_name: '  Анна  ',
      city: 'Київ',
      age_group: '30-34',
    });
    expect(r).toEqual({
      ok: true,
      value: { displayName: 'Анна', city: 'Київ', ageGroup: '30-34' },
    });
  });

  it('accepts a name-only update (city/age skipped)', () => {
    const r = validateProfileUpdate({ display_name: 'Оля' });
    expect(r).toEqual({ ok: true, value: { displayName: 'Оля' } });
  });

  it('treats an explicit null city as a clear', () => {
    const r = validateProfileUpdate({ city: null });
    expect(r).toEqual({ ok: true, value: { city: null } });
  });

  it('rejects a name shorter than 2 code points', () => {
    const r = validateProfileUpdate({ display_name: 'A' });
    expect(r.ok).toBe(false);
  });

  it('rejects a name longer than 30 code points', () => {
    const r = validateProfileUpdate({ display_name: 'я'.repeat(31) });
    expect(r.ok).toBe(false);
  });

  it('counts emoji by code point, not byte length (edge case)', () => {
    // 5 heart emoji = 5 code points, well under 30 → accepted.
    const r = validateProfileUpdate({ display_name: '❤️❤️❤️' });
    expect(r.ok).toBe(true);
  });

  it('treats an empty city string as a clear (null)', () => {
    const r = validateProfileUpdate({ display_name: 'Іра', city: '   ' });
    expect(r).toEqual({ ok: true, value: { displayName: 'Іра', city: null } });
  });

  it('rejects an unknown age_group', () => {
    const r = validateProfileUpdate({ display_name: 'Іра', age_group: '50+' });
    expect(r.ok).toBe(false);
  });

  it('accepts every declared age group', () => {
    for (const g of AGE_GROUPS) {
      expect(validateProfileUpdate({ age_group: g }).ok).toBe(true);
    }
  });

  it('rejects an empty update (no fields)', () => {
    expect(validateProfileUpdate({}).ok).toBe(false);
  });

  it('rejects a non-object body', () => {
    expect(validateProfileUpdate(null).ok).toBe(false);
    expect(validateProfileUpdate('x').ok).toBe(false);
  });

  it('rejects a non-string display_name', () => {
    expect(validateProfileUpdate({ display_name: 42 }).ok).toBe(false);
  });
});
