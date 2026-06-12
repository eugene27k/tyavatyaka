import { and, eq, gt, isNull, sql } from 'drizzle-orm';

import { getDb } from '../db/client';
import { otpCodes, refreshTokens, users } from '../db/schema';

import {
  generateOtpCode,
  generateRefreshToken,
  normalizeEmail,
  sha256,
  verifyHash,
} from './crypto';
import { sendOtpEmail } from './email';
import { REFRESH_TOKEN_TTL_SECONDS, signAccessToken } from './jwt';

/** OTP validity: 10 minutes (E1-S3 AC #4). */
const OTP_TTL_MS = 10 * 60 * 1000;
/** Max verify attempts before lockout (E1-S3 AC #8). */
export const MAX_OTP_ATTEMPTS = 3;

export interface IssuedTokens {
  accessToken: string;
  refreshToken: string;
  userId: string;
}

export type VerifyResult =
  | { ok: true; tokens: IssuedTokens }
  | { ok: false; reason: 'no_code' | 'expired' | 'locked' | 'invalid' };

/**
 * Request an OTP for an email (E1-S3 AC #3/#4). Always behaves identically
 * whether or not the email is already registered (privacy — AC edge case): a
 * fresh code is generated, hashed, stored, and "sent". Any prior unconsumed
 * code for the email is invalidated first (one live code per email).
 */
export async function requestOtp(rawEmail: string): Promise<void> {
  const email = normalizeEmail(rawEmail);
  const db = getDb();
  const code = generateOtpCode();
  const expiresAt = new Date(Date.now() + OTP_TTL_MS);

  // Invalidate previous live codes, then insert the new one.
  await db.delete(otpCodes).where(and(eq(otpCodes.email, email), isNull(otpCodes.consumedAt)));
  await db.insert(otpCodes).values({ email, codeHash: sha256(code), expiresAt });

  await sendOtpEmail(email, code);
}

/**
 * Verify an OTP and, on success, create/find the user and issue tokens
 * (E1-S3 AC #6/#10). Enforces expiry (AC #4), the 3-attempt lockout (AC #8),
 * and single-use (consumed code can't be replayed). Generic failure reasons
 * avoid leaking which step failed.
 */
export async function verifyOtp(rawEmail: string, code: string): Promise<VerifyResult> {
  const email = normalizeEmail(rawEmail);
  const db = getDb();

  const rows = await db
    .select()
    .from(otpCodes)
    .where(and(eq(otpCodes.email, email), isNull(otpCodes.consumedAt)))
    .orderBy(sql`${otpCodes.createdAt} desc`)
    .limit(1);
  const otp = rows[0];

  if (!otp) {
    return { ok: false, reason: 'no_code' };
  }
  if (otp.attempts >= MAX_OTP_ATTEMPTS) {
    return { ok: false, reason: 'locked' };
  }
  if (otp.expiresAt.getTime() < Date.now()) {
    return { ok: false, reason: 'expired' };
  }

  if (!verifyHash(code, otp.codeHash)) {
    await db
      .update(otpCodes)
      .set({ attempts: otp.attempts + 1 })
      .where(eq(otpCodes.id, otp.id));
    // Re-read to report lockout precisely on the attempt that trips it.
    return { ok: false, reason: otp.attempts + 1 >= MAX_OTP_ATTEMPTS ? 'locked' : 'invalid' };
  }

  // Correct code → consume it (single-use).
  await db.update(otpCodes).set({ consumedAt: new Date() }).where(eq(otpCodes.id, otp.id));

  // Find-or-create the user by email.
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  let userId = existing[0]?.id;
  if (!userId) {
    const inserted = await db.insert(users).values({ email }).returning({ id: users.id });
    userId = inserted[0]!.id;
  }

  const tokens = await issueTokens(userId);
  return { ok: true, tokens };
}

/** Issue an access JWT + persist a hashed refresh token. */
async function issueTokens(userId: string): Promise<IssuedTokens> {
  const db = getDb();
  const refreshToken = generateRefreshToken();
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000);
  await db.insert(refreshTokens).values({ userId, tokenHash: sha256(refreshToken), expiresAt });
  return { accessToken: signAccessToken(userId), refreshToken, userId };
}

/**
 * Exchange a valid, non-revoked, non-expired refresh token for a new access
 * token + rotated refresh token (E1-S3 AC #10). The old refresh token is
 * revoked (rotation) so a leaked token has a short useful life.
 */
export async function refreshSession(rawRefreshToken: string): Promise<IssuedTokens | null> {
  const db = getDb();
  const tokenHash = sha256(rawRefreshToken);
  const rows = await db
    .select()
    .from(refreshTokens)
    .where(
      and(
        eq(refreshTokens.tokenHash, tokenHash),
        isNull(refreshTokens.revokedAt),
        gt(refreshTokens.expiresAt, new Date()),
      ),
    )
    .limit(1);
  const existing = rows[0];
  if (!existing) {
    return null;
  }
  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(eq(refreshTokens.id, existing.id));
  return issueTokens(existing.userId);
}

/**
 * Did this refresh token exist but get explicitly revoked (vs simply unknown or
 * expired)? Lets `/refresh` distinguish a security revocation (E1-S11 account
 * lock) from an ordinary invalid token, so the app can show the right message.
 */
export async function wasRefreshTokenRevoked(rawRefreshToken: string): Promise<boolean> {
  const db = getDb();
  const rows = await db
    .select({ revokedAt: refreshTokens.revokedAt })
    .from(refreshTokens)
    .where(eq(refreshTokens.tokenHash, sha256(rawRefreshToken)))
    .limit(1);
  return Boolean(rows[0]?.revokedAt);
}
