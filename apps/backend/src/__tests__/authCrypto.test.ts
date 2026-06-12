import {
  generateOtpCode,
  generateRefreshToken,
  isValidEmail,
  normalizeEmail,
  sha256,
  verifyHash,
} from '../auth/crypto';

describe('auth crypto', () => {
  it('generateOtpCode returns a 6-digit zero-padded string', () => {
    for (let i = 0; i < 200; i += 1) {
      const code = generateOtpCode();
      expect(code).toMatch(/^\d{6}$/);
    }
  });

  it('generateRefreshToken returns a high-entropy base64url string', () => {
    const a = generateRefreshToken();
    const b = generateRefreshToken();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(a.length).toBeGreaterThanOrEqual(40);
  });

  it('verifyHash matches a value against its sha256, rejects others', () => {
    const hash = sha256('123456');
    expect(verifyHash('123456', hash)).toBe(true);
    expect(verifyHash('654321', hash)).toBe(false);
    expect(verifyHash('', hash)).toBe(false);
  });

  it('verifyHash is false (not a throw) on length mismatch', () => {
    expect(verifyHash('x', 'deadbeef')).toBe(false);
  });

  it('normalizeEmail trims + lowercases', () => {
    expect(normalizeEmail('  Anna@Example.COM ')).toBe('anna@example.com');
  });

  it('isValidEmail matches the AC #2 regex behavior', () => {
    expect(isValidEmail('a@b.co')).toBe(true);
    expect(isValidEmail('anna@example.com')).toBe(true);
    expect(isValidEmail('no-at')).toBe(false);
    expect(isValidEmail('a@b')).toBe(false);
    expect(isValidEmail('a b@c.com')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });
});
