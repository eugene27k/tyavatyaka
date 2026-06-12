import { isValidEmail } from '@/lib/authApi';

describe('authApi.isValidEmail', () => {
  it('accepts well-formed emails (mirrors server AC #2 regex)', () => {
    expect(isValidEmail('anna@example.com')).toBe(true);
    expect(isValidEmail('a@b.co')).toBe(true);
    expect(isValidEmail('  anna@example.com  ')).toBe(true); // trimmed
  });

  it('rejects malformed emails', () => {
    expect(isValidEmail('no-at')).toBe(false);
    expect(isValidEmail('a@b')).toBe(false);
    expect(isValidEmail('a b@c.com')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });
});
