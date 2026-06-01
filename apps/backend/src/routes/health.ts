import type { FastifyInstance } from 'fastify';

import type { Env } from '../config/env';
import { getVersion } from '../lib/version';

interface HealthRouteOptions {
  env: Env;
}

/**
 * GET /api/v1/health → { status: 'ok', version, env }
 *
 * Liveness/readiness probe. `version` from package.json, `env` from validated
 * config. Public (no auth) — also used by the Docker HEALTHCHECK.
 */
export async function healthRoutes(
  app: FastifyInstance,
  opts: HealthRouteOptions,
): Promise<void> {
  app.get('/health', async () => ({
    status: 'ok' as const,
    version: getVersion(),
    env: opts.env.NODE_ENV,
  }));
}
