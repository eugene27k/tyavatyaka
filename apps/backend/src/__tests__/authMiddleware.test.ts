import Fastify, { type FastifyInstance } from 'fastify';

import { requireAuth } from '../auth/middleware';
import { signAccessToken } from '../auth/jwt';

// requireAuth reads users.tokens_valid_after (E1-S11 kill-switch). Mock the DB so
// these stay unit tests: `mockLimit` resolves the single-row lookup.
const mockLimit = jest.fn();
jest.mock('../db/client', () => ({
  getDb: () => ({
    select: () => ({ from: () => ({ where: () => ({ limit: () => mockLimit() }) }) }),
  }),
}));

/**
 * Unit test for requireAuth: a protected route returns 401 without a valid
 * Bearer token, 401 when the session was revoked, and 200 otherwise.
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
    mockLimit.mockResolvedValue([]); // default: no lock record → allow
    app = buildProtectedApp();
  });
  afterEach(async () => {
    mockLimit.mockReset();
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

  it('401s SESSION_REVOKED when the token predates tokens_valid_after', async () => {
    const token = signAccessToken('user-99');
    // Account locked 1 minute from now → a token minted now is invalidated.
    mockLimit.mockResolvedValue([{ tokensValidAfter: new Date(Date.now() + 60_000) }]);
    const res = await app.inject({
      method: 'GET',
      url: '/protected',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(401);
    expect(res.json<{ code: string }>().code).toBe('SESSION_REVOKED');
  });
});
