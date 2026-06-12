import { and, eq, isNull, sql } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';

import { buildApp } from '../app';
import { normalizeEmail, sha256 } from '../auth/crypto';
import { loadEnv } from '../config/env';
import { closeDb, getDb } from '../db/client';
import { lockCodes, otpCodes } from '../db/schema';

/**
 * Remote account-lock flow (E1-S11) against a real Postgres via inject(). Gated
 * on RUN_DB_TESTS=1. Verifies that confirming a lock code revokes EVERY session:
 * the refresh token can no longer refresh (REFRESH_REVOKED) and the existing
 * access token is rejected by requireAuth (SESSION_REVOKED).
 */
const shouldRun = process.env.RUN_DB_TESTS === '1';
const maybe = shouldRun ? describe : describe.skip;

function recoverCode(codeHash: string): string {
  for (let i = 0; i < 1_000_000; i += 1) {
    const candidate = String(i).padStart(6, '0');
    if (sha256(candidate) === codeHash) return candidate;
  }
  throw new Error('code not recoverable');
}

async function latestOtp(email: string): Promise<string> {
  const db = getDb();
  const rows = await db
    .select()
    .from(otpCodes)
    .where(and(eq(otpCodes.email, normalizeEmail(email)), isNull(otpCodes.consumedAt)))
    .orderBy(sql`${otpCodes.createdAt} desc`)
    .limit(1);
  return recoverCode(rows[0]!.codeHash);
}

async function latestLockCode(email: string): Promise<string> {
  const db = getDb();
  const rows = await db
    .select()
    .from(lockCodes)
    .where(and(eq(lockCodes.email, normalizeEmail(email)), isNull(lockCodes.consumedAt)))
    .orderBy(sql`${lockCodes.createdAt} desc`)
    .limit(1);
  return recoverCode(rows[0]!.codeHash);
}

maybe('account-lock integration (E1-S11)', () => {
  let app: FastifyInstance;
  const email = `lock-${Date.now()}@example.com`;

  beforeAll(async () => {
    app = await buildApp(loadEnv({ NODE_ENV: 'test', LOG_LEVEL: 'silent' }));
  });
  afterAll(async () => {
    await app.close();
    await closeDb();
  });

  async function signUp(): Promise<{ accessToken: string; refreshToken: string }> {
    await app.inject({ method: 'POST', url: '/api/v1/auth/otp/request', payload: { email } });
    const code = await latestOtp(email);
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/otp/verify',
      payload: { email, code },
    });
    const body = res.json<{ access_token: string; refresh_token: string }>();
    return { accessToken: body.access_token, refreshToken: body.refresh_token };
  }

  it('revokes all sessions after lock confirmation', async () => {
    const { accessToken, refreshToken } = await signUp();

    // Sanity: the access token works before the lock.
    const before = await app.inject({
      method: 'GET',
      url: '/api/v1/users/me/consent-status',
      headers: { authorization: `Bearer ${accessToken}` },
    });
    expect(before.statusCode).toBe(200);

    // Lock request → confirm.
    const reqRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/lock/request',
      payload: { email },
    });
    expect(reqRes.statusCode).toBe(202);
    const lockCode = await latestLockCode(email);
    const confirmRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/lock/confirm',
      payload: { email, code: lockCode },
    });
    expect(confirmRes.statusCode).toBe(200);

    // The old access token is now rejected as revoked.
    const after = await app.inject({
      method: 'GET',
      url: '/api/v1/users/me/consent-status',
      headers: { authorization: `Bearer ${accessToken}` },
    });
    expect(after.statusCode).toBe(401);
    expect(after.json<{ code: string }>().code).toBe('SESSION_REVOKED');

    // The refresh token is revoked → refresh fails with REFRESH_REVOKED.
    const refresh = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/refresh',
      payload: { refresh_token: refreshToken },
    });
    expect(refresh.statusCode).toBe(401);
    expect(refresh.json<{ code: string }>().code).toBe('REFRESH_REVOKED');
  });

  it('always returns 202 for a lock request regardless of account existence', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/lock/request',
      payload: { email: `nobody-${Date.now()}@example.com` },
    });
    expect(res.statusCode).toBe(202);
  });
});
