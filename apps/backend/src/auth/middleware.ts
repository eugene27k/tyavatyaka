import { eq } from 'drizzle-orm';
import type { FastifyReply, FastifyRequest } from 'fastify';

import { getDb } from '../db/client';
import { users } from '../db/schema';

import { verifyAccessToken } from './jwt';

declare module 'fastify' {
  interface FastifyRequest {
    /** Set by `requireAuth` once a valid access token is verified. */
    userId?: string;
  }
}

/**
 * Auth preHandler: verifies the `Authorization: Bearer <jwt>` header and sets
 * `req.userId`. Rejects with a structured 401 on any failure — missing header,
 * malformed/expired token (UNAUTHORIZED), or a token revoked by the remote
 * account-lock kill-switch (SESSION_REVOKED, E1-S11).
 *
 * The lock check reads `users.tokens_valid_after` (one indexed PK lookup) and
 * rejects any token whose `iat` predates it. This is the price of revoking
 * stateless 30-day JWTs; acceptable per-request cost for MVP (a future
 * optimization is a short access TTL so only refresh needs the check).
 */
export async function requireAuth(req: FastifyRequest, reply: FastifyReply): Promise<void> {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
  const claims = token ? verifyAccessToken(token) : null;
  if (!claims) {
    await reply
      .status(401)
      .send({ error: 'Authentication required', code: 'UNAUTHORIZED', request_id: req.id });
    return;
  }

  // Kill-switch: a remote lock (E1-S11) stamps tokens_valid_after = now, so every
  // token minted before that instant (incl. a stolen device's) stops working.
  const db = getDb();
  const [row] = await db
    .select({ tokensValidAfter: users.tokensValidAfter })
    .from(users)
    .where(eq(users.id, claims.sub))
    .limit(1);
  if (row?.tokensValidAfter && claims.iat * 1000 < row.tokensValidAfter.getTime()) {
    await reply.status(401).send({
      error: 'Session ended for security',
      code: 'SESSION_REVOKED',
      request_id: req.id,
    });
    return;
  }

  req.userId = claims.sub;
}
