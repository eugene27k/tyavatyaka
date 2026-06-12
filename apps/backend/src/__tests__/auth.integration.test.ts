import { and, eq, isNull, sql } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';

import { buildApp } from '../app';
import { normalizeEmail, sha256 } from '../auth/crypto';
import { verifyAccessToken } from '../auth/jwt';
import { loadEnv } from '../config/env';
import { closeDb, getDb } from '../db/client';
import { otpCodes } from '../db/schema';

/**
 * Full passwordless-auth flow (E1-S3) against a real Postgres + the Fastify app
 * via inject(). Gated on RUN_DB_TESTS=1 so the default suite stays green without
 * a DB. The OTP code isn't emailed (dev seam logs it), so the test reads the
 * stored row and brute-forces the matching 6-digit code via its hash — exercising
 * the real verify path end-to-end.
 */
const shouldRun = process.env.RUN_DB_TESTS === '1';
const maybe = shouldRun ? describe : describe.skip;

/** Recover the plaintext code for a stored OTP by matching its sha256 hash. */
function recoverCode(codeHash: string): string {
  for (let i = 0; i < 1_000_000; i += 1) {
    const candidate = String(i).padStart(6, '0');
    if (sha256(candidate) === codeHash) {
      return candidate;
    }
  }
  throw new Error('code not recoverable');
}

async function latestCode(email: string): Promise<string> {
  const db = getDb();
  const rows = await db
    .select()
    .from(otpCodes)
    .where(and(eq(otpCodes.email, normalizeEmail(email)), isNull(otpCodes.consumedAt)))
    .orderBy(sql`${otpCodes.createdAt} desc`)
    .limit(1);
  return recoverCode(rows[0]!.codeHash);
}

maybe('auth integration — OTP signup + refresh', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp(loadEnv({ NODE_ENV: 'test', LOG_LEVEL: 'silent' }));
  });

  afterAll(async () => {
    await app.close();
    await closeDb();
  });

  beforeEach(async () => {
    const db = getDb();
    await db.execute(sql`TRUNCATE TABLE refresh_tokens, otp_codes RESTART IDENTITY CASCADE`);
    await db.execute(sql`DELETE FROM users WHERE email LIKE '%@itest.local'`);
  });

  it('request → verify issues a valid access token + creates the user', async () => {
    const email = 'anna@itest.local';
    const reqRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/otp/request',
      payload: { email },
    });
    expect(reqRes.statusCode).toBe(202);

    const code = await latestCode(email);
    const verRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/otp/verify',
      payload: { email, code },
    });
    expect(verRes.statusCode).toBe(200);
    const body = verRes.json<{ access_token: string; refresh_token: string; user_id: string }>();
    expect(verifyAccessToken(body.access_token)?.sub).toBe(body.user_id);
    expect(body.refresh_token.length).toBeGreaterThan(20);
  });

  it('wrong code 3× locks the OTP (429 OTP_LOCKED)', async () => {
    const email = 'lock@itest.local';
    await app.inject({ method: 'POST', url: '/api/v1/auth/otp/request', payload: { email } });

    for (let i = 0; i < 2; i += 1) {
      const r = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/otp/verify',
        payload: { email, code: '000000' },
      });
      expect(r.statusCode).toBe(401);
    }
    const third = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/otp/verify',
      payload: { email, code: '000000' },
    });
    expect(third.statusCode).toBe(429);
    expect(third.json<{ code: string }>().code).toBe('OTP_LOCKED');
  });

  it('a consumed code cannot be replayed', async () => {
    const email = 'replay@itest.local';
    await app.inject({ method: 'POST', url: '/api/v1/auth/otp/request', payload: { email } });
    const code = await latestCode(email);

    const first = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/otp/verify',
      payload: { email, code },
    });
    expect(first.statusCode).toBe(200);

    const replay = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/otp/verify',
      payload: { email, code },
    });
    expect(replay.statusCode).toBe(401); // code consumed → no live code
  });

  it('refresh rotates tokens; the old refresh token is rejected after use', async () => {
    const email = 'refresh@itest.local';
    await app.inject({ method: 'POST', url: '/api/v1/auth/otp/request', payload: { email } });
    const code = await latestCode(email);
    const verify = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/otp/verify',
      payload: { email, code },
    });
    const { refresh_token: original } = verify.json<{ refresh_token: string }>();

    const r1 = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/refresh',
      payload: { refresh_token: original },
    });
    expect(r1.statusCode).toBe(200);
    const rotated = r1.json<{ refresh_token: string }>().refresh_token;
    expect(rotated).not.toBe(original);

    // The original (now revoked) token must be rejected.
    const reuse = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/refresh',
      payload: { refresh_token: original },
    });
    expect(reuse.statusCode).toBe(401);
  });

  it('request for an unknown email still returns 202 (no account enumeration)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/otp/request',
      payload: { email: 'ghost@itest.local' },
    });
    expect(res.statusCode).toBe(202);
  });

  it('rejects a malformed email with 400 VALIDATION_ERROR', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/otp/request',
      payload: { email: 'not-an-email' },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json<{ code: string }>().code).toBe('VALIDATION_ERROR');
  });
});
