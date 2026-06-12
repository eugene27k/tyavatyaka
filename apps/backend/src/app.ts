import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import Fastify, { type FastifyInstance } from 'fastify';

import { parseCorsOrigin, type Env } from './config/env';
import { registerErrorHandler } from './lib/errors';
import { loggerOptions } from './lib/logger';
import { getRateLimitRedis } from './lib/rateLimitStore';
import { genReqId } from './lib/requestId';
import { authRoutes } from './routes/auth';
import { childrenRoutes } from './routes/children';
import { conversationRoutes } from './routes/conversations';
import { healthRoutes } from './routes/health';
import { userRoutes } from './routes/users';

/**
 * Build a fully-configured Fastify instance WITHOUT binding a port.
 *
 * Kept separate from `server.ts` so tests can use `app.inject()` (no open
 * socket, no port conflicts). Plugin order is deliberate:
 *   1. request-id hook first → every subsequent log line carries request_id
 *   2. helmet (security headers) + cors early
 *   3. rate-limit (global scaffold; per-route limits arrive in E1-S3/E2)
 *   4. error + not-found handlers
 *   5. routes under /api/v1
 */
export async function buildApp(env: Env): Promise<FastifyInstance> {
  const app = Fastify({
    logger: loggerOptions(env),
    // IMPORTANT: `false` (not 'x-request-id') so Fastify ALWAYS calls genReqId.
    // With a header name set, Fastify adopts the raw inbound header verbatim and
    // skips genReqId — defeating sanitization (a newline id would 500 on echo,
    // an oversized one would amplify logs). We read + validate the header
    // ourselves inside genReqId instead.
    requestIdHeader: false,
    requestIdLogLabel: 'request_id',
    genReqId,
  });

  // Echo the (validated) request id back to the client.
  app.addHook('onRequest', async (req, reply) => {
    void reply.header('x-request-id', req.id);
  });

  await app.register(helmet);
  await app.register(cors, { origin: parseCorsOrigin(env.CORS_ORIGIN) });

  // Shared Redis store when REDIS_URL is set (multi-instance correct); falls
  // back to the in-process store otherwise.
  const redis = getRateLimitRedis(env);
  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
    ...(redis ? { redis } : {}),
  });

  registerErrorHandler(app);

  await app.register(healthRoutes, { prefix: '/api/v1', env });
  await app.register(authRoutes, { prefix: '/api/v1/auth' });
  await app.register(userRoutes, { prefix: '/api/v1/users' });
  await app.register(childrenRoutes, { prefix: '/api/v1/children' });
  await app.register(conversationRoutes, { prefix: '/api/v1/conversations' });

  return app;
}
