import { and, eq, isNull, sql } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';

import { buildApp } from '../app';
import { normalizeEmail, sha256 } from '../auth/crypto';
import { loadEnv } from '../config/env';
import { closeDb, getDb } from '../db/client';
import { otpCodes } from '../db/schema';

/**
 * Chat flow (E2-S3) against a real Postgres via inject(). Gated on RUN_DB_TESTS=1.
 * Verifies a turn gets a (mock) AI reply and that a repeated client_message_id is
 * idempotent (no duplicate turn).
 */
const shouldRun = process.env.RUN_DB_TESTS === '1';
const maybe = shouldRun ? describe : describe.skip;

function recoverCode(codeHash: string): string {
  for (let i = 0; i < 1_000_000; i += 1) {
    const c = String(i).padStart(6, '0');
    if (sha256(c) === codeHash) return c;
  }
  throw new Error('code not recoverable');
}

maybe('chat integration (E2-S3)', () => {
  let app: FastifyInstance;
  let token: string;
  const email = `chat-${Date.now()}@example.com`;
  const clientMessageId = '22222222-2222-4222-8222-222222222222';

  beforeAll(async () => {
    app = await buildApp(loadEnv({ NODE_ENV: 'test', LOG_LEVEL: 'silent' }));
    await app.inject({ method: 'POST', url: '/api/v1/auth/otp/request', payload: { email } });
    const db = getDb();
    const rows = await db
      .select()
      .from(otpCodes)
      .where(and(eq(otpCodes.email, normalizeEmail(email)), isNull(otpCodes.consumedAt)))
      .orderBy(sql`${otpCodes.createdAt} desc`)
      .limit(1);
    const verify = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/otp/verify',
      payload: { email, code: recoverCode(rows[0]!.codeHash) },
    });
    token = verify.json<{ access_token: string }>().access_token;
  });
  afterAll(async () => {
    await app.close();
    await closeDb();
  });

  it('returns an AI reply for a new conversation', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/conversations/messages',
      headers: { authorization: `Bearer ${token}` },
      payload: {
        content: 'малюк погано спить',
        conversation_id: 'new',
        client_message_id: clientMessageId,
      },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json<{ conversation_id: string; ai_message: { content: string } }>();
    expect(body.conversation_id).toBeTruthy();
    expect(body.ai_message.content.length).toBeGreaterThan(0);
  });

  it('is idempotent on a repeated client_message_id', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/conversations/messages',
      headers: { authorization: `Bearer ${token}` },
      payload: {
        content: 'малюк погано спить',
        conversation_id: 'new',
        client_message_id: clientMessageId,
      },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json<{ idempotent: boolean }>().idempotent).toBe(true);
  });

  it('401s without a token', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/conversations/messages',
      payload: { content: 'hi', conversation_id: 'new', client_message_id: clientMessageId },
    });
    expect(res.statusCode).toBe(401);
  });
});
