import type { FastifyInstance } from 'fastify';

import { buildApp } from '../app';
import { loadEnv } from '../config/env';

describe('GET /api/v1/health', () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    app = await buildApp(loadEnv({ NODE_ENV: 'test', LOG_LEVEL: 'silent' }));
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns 200 with status ok, a version string, and the env', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/health' });
    expect(res.statusCode).toBe(200);
    const body = res.json<{ status: string; version: string; env: string }>();
    expect(body.status).toBe('ok');
    expect(typeof body.version).toBe('string');
    expect(body.version.length).toBeGreaterThan(0);
    expect(body.env).toBe('test');
  });

  it('echoes a SAFE incoming x-request-id back in the response header', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/health',
      headers: { 'x-request-id': 'test-req-123' },
    });
    expect(res.headers['x-request-id']).toBe('test-req-123');
  });

  it('generates a request id when none is provided', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/health' });
    expect(res.headers['x-request-id']).toBeDefined();
    expect(String(res.headers['x-request-id']).length).toBeGreaterThan(0);
  });

  it('rejects an UNSAFE inbound x-request-id (newline) without 500ing', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/health',
      headers: { 'x-request-id': 'bad\nid' },
    });
    expect(res.statusCode).toBe(200);
    // The malicious value must NOT be reflected; a generated UUID is used instead.
    expect(res.headers['x-request-id']).not.toBe('bad\nid');
    expect(res.headers['x-request-id']).not.toContain('\n');
  });

  it('rejects an over-long inbound x-request-id (>128 chars)', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/health',
      headers: { 'x-request-id': 'a'.repeat(200) },
    });
    expect(res.statusCode).toBe(200);
    expect(String(res.headers['x-request-id']).length).toBeLessThanOrEqual(128);
  });
});

describe('error contract', () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    app = await buildApp(loadEnv({ NODE_ENV: 'test', LOG_LEVEL: 'silent' }));
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns the structured { error, code, request_id } shape with code NOT_FOUND for unknown routes', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/does-not-exist' });
    expect(res.statusCode).toBe(404);
    const body = res.json<{ error: string; code: string; request_id: string }>();
    expect(body.error).toBe('Not Found');
    expect(body.code).toBe('NOT_FOUND');
    expect(typeof body.request_id).toBe('string');
    expect(body.request_id.length).toBeGreaterThan(0);
  });
});
