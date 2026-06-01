import { randomUUID } from 'node:crypto';

import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import Fastify, { type FastifyInstance } from 'fastify';

import type { Env } from './config/env';
import { registerErrorHandler } from './lib/errors';
import { loggerOptions } from './lib/logger';
import { healthRoutes } from './routes/health';

/**
 * Build a fully-configured Fastify instance WITHOUT binding a port.
 *
 * Kept separate from `server.ts` so tests can use `app.inject()` (no open
 * socket, no port conflicts). Plugin order is deliberate:
 *   1. request-id hook first → every subsequent log line carries request_id
 *   2. helmet (security headers) + cors early
 *   3. rate-limit (global scaffold; per-route limits arrive in E1-S3/E2)
 *   4. error handler
 *   5. routes under /api/v1
 */
export async function buildApp(env: Env): Promise<FastifyInstance> {
  const app = Fastify({
    logger: loggerOptions(env),
    requestIdHeader: 'x-request-id',
    requestIdLogLabel: 'request_id',
    genReqId: () => randomUUID(),
  });

  // Echo the resolved request id back to the client.
  app.addHook('onRequest', async (req, reply) => {
    void reply.header('x-request-id', req.id);
  });

  await app.register(helmet);
  await app.register(cors, { origin: true });
  await app.register(rateLimit, { max: 100, timeWindow: '1 minute' });

  registerErrorHandler(app);

  await app.register(healthRoutes, { prefix: '/api/v1', env });

  return app;
}
