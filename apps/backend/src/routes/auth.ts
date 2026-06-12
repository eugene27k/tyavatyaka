import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { isValidEmail, normalizeEmail } from '../auth/crypto';
import { ACCESS_TOKEN_TTL_SECONDS, REFRESH_TOKEN_TTL_SECONDS } from '../auth/jwt';
import { confirmAccountLock, requestAccountLock } from '../auth/lock';
import { refreshSession, requestOtp, verifyOtp, wasRefreshTokenRevoked } from '../auth/service';

interface OtpRequestBody {
  email?: unknown;
}
interface OtpVerifyBody {
  email?: unknown;
  code?: unknown;
}
interface RefreshBody {
  refresh_token?: unknown;
}
interface LockRequestBody {
  email?: unknown;
}
interface LockConfirmBody {
  email?: unknown;
  code?: unknown;
}

/**
 * Auth routes (E1-S3) under /api/v1/auth.
 *
 * - POST /otp/request  → always 202 (never reveals whether the email exists —
 *   privacy AC edge case). Rate-limited 3/hour per email.
 * - POST /otp/verify   → 200 + tokens on success; 401 with a stable code on
 *   failure (invalid / expired / locked).
 * - POST /refresh      → 200 + rotated tokens, or 401.
 *
 * The global limiter (app.ts, 100/min) covers IP-level abuse; the per-route
 * `config.rateLimit` here adds the tighter per-email OTP cap (AC #8 / tech-notes).
 */
export async function authRoutes(app: FastifyInstance): Promise<void> {
  app.post(
    '/otp/request',
    {
      config: {
        rateLimit: {
          max: 3,
          timeWindow: '1 hour',
          keyGenerator: (req: FastifyRequest) => {
            const body = req.body as OtpRequestBody | undefined;
            const email = typeof body?.email === 'string' ? normalizeEmail(body.email) : 'anon';
            return `otp-req:${email}`;
          },
        },
      },
    },
    async (req: FastifyRequest, reply: FastifyReply) => {
      const body = req.body as OtpRequestBody;
      const email = typeof body.email === 'string' ? body.email : '';
      if (!isValidEmail(email)) {
        return reply
          .status(400)
          .send({ error: 'Invalid email', code: 'VALIDATION_ERROR', request_id: req.id });
      }
      await requestOtp(email);
      // Always 202 — identical response whether or not the email is registered.
      return reply.status(202).send({ status: 'sent' });
    },
  );

  app.post('/otp/verify', async (req: FastifyRequest, reply: FastifyReply) => {
    const body = req.body as OtpVerifyBody;
    const email = typeof body.email === 'string' ? body.email : '';
    const code = typeof body.code === 'string' ? body.code : '';
    if (!isValidEmail(email) || !/^\d{6}$/.test(code)) {
      return reply
        .status(400)
        .send({ error: 'Invalid email or code', code: 'VALIDATION_ERROR', request_id: req.id });
    }

    const result = await verifyOtp(email, code);
    if (!result.ok) {
      const status = result.reason === 'locked' ? 429 : 401;
      const codeMap = {
        no_code: 'OTP_NOT_FOUND',
        expired: 'OTP_EXPIRED',
        locked: 'OTP_LOCKED',
        invalid: 'OTP_INVALID',
      } as const;
      return reply.status(status).send({
        error: 'OTP verification failed',
        code: codeMap[result.reason],
        request_id: req.id,
      });
    }

    return reply.status(200).send(serializeTokens(result.tokens));
  });

  app.post('/refresh', async (req: FastifyRequest, reply: FastifyReply) => {
    const body = req.body as RefreshBody;
    const token = typeof body.refresh_token === 'string' ? body.refresh_token : '';
    if (!token) {
      return reply
        .status(400)
        .send({ error: 'Missing refresh_token', code: 'VALIDATION_ERROR', request_id: req.id });
    }
    const tokens = await refreshSession(token);
    if (!tokens) {
      // Distinguish a security revocation (account lock, E1-S11) from an ordinary
      // invalid/expired token so the app can show the right message.
      const revoked = await wasRefreshTokenRevoked(token);
      return reply.status(401).send({
        error: revoked ? 'Session ended for security' : 'Invalid refresh token',
        code: revoked ? 'REFRESH_REVOKED' : 'REFRESH_INVALID',
        request_id: req.id,
      });
    }
    return reply.status(200).send(serializeTokens(tokens));
  });

  // ─── Remote account lock (E1-S11) ───
  // Requested from the web form (tyavatyaka.com/account/lock) when a device is
  // lost; confirming the emailed code revokes every session for the account.
  app.post(
    '/lock/request',
    {
      config: {
        rateLimit: {
          max: 3,
          timeWindow: '1 day',
          keyGenerator: (req: FastifyRequest) => {
            const body = req.body as LockRequestBody | undefined;
            const email = typeof body?.email === 'string' ? normalizeEmail(body.email) : 'anon';
            return `lock-req:${email}`;
          },
        },
      },
    },
    async (req: FastifyRequest, reply: FastifyReply) => {
      const body = req.body as LockRequestBody;
      const email = typeof body.email === 'string' ? body.email : '';
      if (!isValidEmail(email)) {
        return reply
          .status(400)
          .send({ error: 'Invalid email', code: 'VALIDATION_ERROR', request_id: req.id });
      }
      await requestAccountLock(email);
      // Always 202 — identical response whether or not the email is registered.
      return reply.status(202).send({ status: 'sent' });
    },
  );

  app.post('/lock/confirm', async (req: FastifyRequest, reply: FastifyReply) => {
    const body = req.body as LockConfirmBody;
    const email = typeof body.email === 'string' ? body.email : '';
    const code = typeof body.code === 'string' ? body.code : '';
    if (!isValidEmail(email) || !/^\d{6}$/.test(code)) {
      return reply
        .status(400)
        .send({ error: 'Invalid email or code', code: 'VALIDATION_ERROR', request_id: req.id });
    }

    const result = await confirmAccountLock(email, code);
    if (!result.ok) {
      const status = result.reason === 'locked' ? 429 : 401;
      const codeMap = {
        no_code: 'LOCK_NOT_FOUND',
        expired: 'LOCK_EXPIRED',
        locked: 'LOCK_LOCKED',
        invalid: 'LOCK_INVALID',
      } as const;
      return reply.status(status).send({
        error: 'Lock confirmation failed',
        code: codeMap[result.reason],
        request_id: req.id,
      });
    }

    return reply.status(200).send({ status: 'locked' });
  });
}

function serializeTokens(tokens: {
  accessToken: string;
  refreshToken: string;
  userId: string;
}): Record<string, unknown> {
  return {
    access_token: tokens.accessToken,
    refresh_token: tokens.refreshToken,
    access_token_expires_in: ACCESS_TOKEN_TTL_SECONDS,
    refresh_token_expires_in: REFRESH_TOKEN_TTL_SECONDS,
    user_id: tokens.userId,
  };
}
