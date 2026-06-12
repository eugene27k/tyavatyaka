import { and, eq, isNull, sql } from 'drizzle-orm';

import { getDb } from '../db/client';
import { lockCodes, refreshTokens, users } from '../db/schema';

import { generateOtpCode, normalizeEmail, sha256, verifyHash } from './crypto';
import { sendLockEmail } from './email';

/** Lock-code validity: 10 minutes. */
const LOCK_CODE_TTL_MS = 10 * 60 * 1000;
/** Max confirm attempts before lockout. */
export const MAX_LOCK_ATTEMPTS = 3;

export type LockConfirmResult =
  | { ok: true }
  | { ok: false; reason: 'no_code' | 'expired' | 'locked' | 'invalid' };

/**
 * Request an account-lock code (E1-S11). Behaves identically whether or not the
 * email is registered (privacy — AC edge): a fresh code is generated, hashed,
 * stored, and "sent"; any prior live code for the email is invalidated first.
 */
export async function requestAccountLock(rawEmail: string): Promise<void> {
  const email = normalizeEmail(rawEmail);
  const db = getDb();
  const code = generateOtpCode();
  const expiresAt = new Date(Date.now() + LOCK_CODE_TTL_MS);

  await db.delete(lockCodes).where(and(eq(lockCodes.email, email), isNull(lockCodes.consumedAt)));
  await db.insert(lockCodes).values({ email, codeHash: sha256(code), expiresAt });

  await sendLockEmail(email, code);
}

/**
 * Confirm a lock code → revoke ALL sessions for the account (E1-S11 AC #3).
 * Stamps `users.tokens_valid_after = now` (kills every stateless access JWT
 * issued before now, incl. a stolen device's) and revokes every live refresh
 * token, atomically. Enforces expiry + a 3-attempt lockout + single-use.
 * Generic result — never reveals whether the account exists.
 */
export async function confirmAccountLock(
  rawEmail: string,
  code: string,
): Promise<LockConfirmResult> {
  const email = normalizeEmail(rawEmail);
  const db = getDb();

  const rows = await db
    .select()
    .from(lockCodes)
    .where(and(eq(lockCodes.email, email), isNull(lockCodes.consumedAt)))
    .orderBy(sql`${lockCodes.createdAt} desc`)
    .limit(1);
  const lock = rows[0];

  if (!lock) return { ok: false, reason: 'no_code' };
  if (lock.attempts >= MAX_LOCK_ATTEMPTS) return { ok: false, reason: 'locked' };
  if (lock.expiresAt.getTime() < Date.now()) return { ok: false, reason: 'expired' };

  if (!verifyHash(code, lock.codeHash)) {
    await db
      .update(lockCodes)
      .set({ attempts: lock.attempts + 1 })
      .where(eq(lockCodes.id, lock.id));
    return { ok: false, reason: lock.attempts + 1 >= MAX_LOCK_ATTEMPTS ? 'locked' : 'invalid' };
  }

  // Correct code → consume it (single-use).
  await db.update(lockCodes).set({ consumedAt: new Date() }).where(eq(lockCodes.id, lock.id));

  // Revoke all sessions for the account (if it exists — generic result either way).
  const userRows = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  const userId = userRows[0]?.id;
  if (userId) {
    const now = new Date();
    await db.transaction(async (tx) => {
      await tx
        .update(users)
        .set({ tokensValidAfter: now, updatedAt: now })
        .where(eq(users.id, userId));
      await tx
        .update(refreshTokens)
        .set({ revokedAt: now })
        .where(and(eq(refreshTokens.userId, userId), isNull(refreshTokens.revokedAt)));
    });
  }

  return { ok: true };
}
