import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

/**
 * Auth crypto primitives (E1-S3). All secrets (OTP codes, refresh tokens) are
 * compared/stored via SHA-256 hashes; raw values never persist server-side.
 */

/** Cryptographically-strong 6-digit OTP as a zero-padded string. */
export function generateOtpCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

/** Opaque high-entropy refresh token (base64url, 32 bytes). */
export function generateRefreshToken(): string {
  return randomBytes(32).toString('base64url');
}

/** SHA-256 hex hash — used for both OTP codes and refresh tokens at rest. */
export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

/**
 * Constant-time comparison of a candidate against a stored hash. Hash the
 * candidate first, then `timingSafeEqual` the equal-length hex digests — avoids
 * leaking match progress via timing.
 */
export function verifyHash(candidate: string, storedHash: string): boolean {
  const candidateHash = sha256(candidate);
  const a = Buffer.from(candidateHash, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}

/** Normalize an email for storage/lookup: trimmed + lowercased. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Server-side email shape check (mirrors the client regex in E1-S3 AC #2). */
export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email);
}
