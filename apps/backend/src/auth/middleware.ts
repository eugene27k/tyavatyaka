import type { FastifyReply, FastifyRequest } from 'fastify';

import { verifyAccessToken } from './jwt';

declare module 'fastify' {
  interface FastifyRequest {
    /** Set by `requireAuth` once a valid access token is verified. */
    userId?: string;
  }
}

/**
 * Auth preHandler: verifies the `Authorization: Bearer <jwt>` header and sets
 * `req.userId`. Rejects with a structured 401 (UNAUTHORIZED) on any failure —
 * missing header, malformed token, bad signature, expired. Attach to any route
 * that requires a signed-in user (E1-S4 consent, E1-S5/S6 profiles, etc.).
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
  req.userId = claims.sub;
}
