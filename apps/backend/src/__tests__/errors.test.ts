import Fastify, { type FastifyInstance } from 'fastify';

import { registerErrorHandler } from '../lib/errors';

/**
 * Unit tests for the error handler's status→code mapping and the rule that any
 * sub-400 status is treated as a 500 (server bug, not a client error).
 */
function buildTestApp(): FastifyInstance {
  const app = Fastify({ logger: false });
  registerErrorHandler(app);
  return app;
}

describe('registerErrorHandler', () => {
  let app: FastifyInstance;

  afterEach(async () => {
    await app.close();
  });

  it('maps a thrown 400 to code BAD_REQUEST and echoes the message', async () => {
    app = buildTestApp();
    app.get('/boom', async () => {
      throw Object.assign(new Error('bad input'), { statusCode: 400 });
    });
    const res = await app.inject({ method: 'GET', url: '/boom' });
    expect(res.statusCode).toBe(400);
    const body = res.json<{ error: string; code: string; request_id: string }>();
    expect(body.code).toBe('BAD_REQUEST');
    expect(body.error).toBe('bad input');
    expect(body.request_id).toBeDefined();
  });

  it('maps a 429 to code RATE_LIMITED', async () => {
    app = buildTestApp();
    app.get('/limited', async () => {
      throw Object.assign(new Error('too many'), { statusCode: 429 });
    });
    const res = await app.inject({ method: 'GET', url: '/limited' });
    expect(res.statusCode).toBe(429);
    expect(res.json<{ code: string }>().code).toBe('RATE_LIMITED');
  });

  it('maps a validation error to code VALIDATION_ERROR', async () => {
    app = buildTestApp();
    app.get('/v', async () => {
      throw Object.assign(new Error('validation failed'), {
        statusCode: 400,
        validation: [{ message: 'x' }],
      });
    });
    const res = await app.inject({ method: 'GET', url: '/v' });
    expect(res.json<{ code: string }>().code).toBe('VALIDATION_ERROR');
  });

  it('returns a generic message + INTERNAL_SERVER_ERROR for a 500 (no leak)', async () => {
    app = buildTestApp();
    app.get('/secret', async () => {
      throw new Error('connection string postgres://user:pass@host leaked');
    });
    const res = await app.inject({ method: 'GET', url: '/secret' });
    expect(res.statusCode).toBe(500);
    const body = res.json<{ error: string; code: string }>();
    expect(body.code).toBe('INTERNAL_SERVER_ERROR');
    expect(body.error).toBe('Internal Server Error');
    expect(body.error).not.toContain('postgres://');
  });

  it('treats a sub-400 status (e.g. 304) as a 500 rather than emitting a bodied 3xx', async () => {
    app = buildTestApp();
    app.get('/weird', async () => {
      throw Object.assign(new Error('not really client error'), { statusCode: 304 });
    });
    const res = await app.inject({ method: 'GET', url: '/weird' });
    expect(res.statusCode).toBe(500);
    expect(res.json<{ code: string }>().code).toBe('INTERNAL_SERVER_ERROR');
  });
});
