import Fastify, { type FastifyInstance } from 'fastify';

import { requireAuth } from '../auth/middleware';
import { signAccessToken } from '../auth/jwt';

/**
 * Unit test for requireAuth: a protected route returns 401 without a valid
 * Bearer token and 200 (+ resolves req.userId) with one. Pure app, no DB.
 */
function buildProtectedApp(): FastifyInstance {
  const app = Fastify({ logger: false });
  app.get('/protected', { preHandler: requireAuth }, async (req) => ({ userId: req.userId }));
  return app;
}

describe('requireAuth', () => {
  let app: FastifyInstance;
  beforeEach(() => {
    process.env.NODE_ENV = 'test';
    app = buildProtectedApp();
  });
  afterEach(async () => {
    await app.close();
  });

  it('401s with no Authorization header', async () => {
    const res = await app.inject({ method: 'GET', url: '/protected' });
    expect(res.statusCode).toBe(401);
    expect(res.json<{ code: string }>().code).toBe('UNAUTHORIZED');
  });

  it('401s with a malformed token', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/protected',
      headers: { authorization: 'Bearer not-a-jwt' },
    });
    expect(res.statusCode).toBe(401);
  });

  it('401s when the scheme is not Bearer', async () => {
    const token = signAccessToken('user-1');
    const res = await app.inject({
      method: 'GET',
      url: '/protected',
      headers: { authorization: token }, // no "Bearer " prefix
    });
    expect(res.statusCode).toBe(401);
  });

  it('200s and exposes req.userId with a valid Bearer token', async () => {
    const token = signAccessToken('user-42');
    const res = await app.inject({
      method: 'GET',
      url: '/protected',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json<{ userId: string }>().userId).toBe('user-42');
  });
});
