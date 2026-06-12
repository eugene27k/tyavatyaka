import { GENDERS, ageMonths, isOutOfTargetAge, validateChildInput } from '../users/child';

// Fixed "now" so age math is deterministic.
const NOW = new Date('2026-06-12T12:00:00.000Z');

describe('ageMonths (E1-S6)', () => {
  it('computes whole months elapsed', () => {
    expect(ageMonths('2025-06-12', NOW)).toBe(12);
    expect(ageMonths('2024-12-12', NOW)).toBe(18);
  });

  it('does not count a month until the day-of-month is reached', () => {
    // Born on the 20th; today is the 12th → the current month does not count yet.
    expect(ageMonths('2025-05-20', NOW)).toBe(12);
  });

  it('never returns negative', () => {
    expect(ageMonths('2027-01-01', NOW)).toBe(0);
  });
});

describe('isOutOfTargetAge (4–28 supported band)', () => {
  it('is false inside the band', () => {
    expect(isOutOfTargetAge(4)).toBe(false);
    expect(isOutOfTargetAge(12)).toBe(false);
    expect(isOutOfTargetAge(28)).toBe(false);
  });
  it('is true outside the band', () => {
    expect(isOutOfTargetAge(3)).toBe(true);
    expect(isOutOfTargetAge(29)).toBe(true);
  });
});

describe('validateChildInput (E1-S6)', () => {
  const base = {
    name: 'Соломійка',
    date_of_birth: '2025-06-12',
    gender: 'girl',
    is_first_child: true,
  };

  it('accepts a valid child and normalizes the name', () => {
    const r = validateChildInput({ ...base, name: '  Тимофій ' }, NOW);
    expect(r).toEqual({
      ok: true,
      value: {
        name: 'Тимофій',
        dateOfBirth: '2025-06-12',
        gender: 'girl',
        isFirstChild: true,
      },
    });
  });

  it('accepts russian letters in the name without complaint (edge case)', () => {
    expect(validateChildInput({ ...base, name: 'Алёна' }, NOW).ok).toBe(true);
  });

  it('accepts every gender option', () => {
    for (const g of GENDERS) {
      expect(validateChildInput({ ...base, gender: g }, NOW).ok).toBe(true);
    }
  });

  it('rejects a future date_of_birth with the UA message + DOB_IN_FUTURE', () => {
    const r = validateChildInput({ ...base, date_of_birth: '2027-01-01' }, NOW);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.code).toBe('DOB_IN_FUTURE');
      expect(r.error).toBe('Дата не може бути в майбутньому');
    }
  });

  it('rejects a DOB more than 5 years ago', () => {
    const r = validateChildInput({ ...base, date_of_birth: '2020-01-01' }, NOW);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('DOB_TOO_OLD');
  });

  it('rejects an impossible calendar date', () => {
    expect(validateChildInput({ ...base, date_of_birth: '2025-02-30' }, NOW).ok).toBe(false);
  });

  it('rejects a malformed date string', () => {
    expect(validateChildInput({ ...base, date_of_birth: '12.06.2025' }, NOW).ok).toBe(false);
  });

  it('rejects an empty or too-long name', () => {
    expect(validateChildInput({ ...base, name: '' }, NOW).ok).toBe(false);
    expect(validateChildInput({ ...base, name: 'я'.repeat(31) }, NOW).ok).toBe(false);
  });

  it('rejects an unknown gender', () => {
    expect(validateChildInput({ ...base, gender: 'other' }, NOW).ok).toBe(false);
  });

  it('rejects a non-boolean is_first_child', () => {
    expect(validateChildInput({ ...base, is_first_child: 'yes' }, NOW).ok).toBe(false);
  });

  it('rejects a non-object body', () => {
    expect(validateChildInput(null, NOW).ok).toBe(false);
  });
});
