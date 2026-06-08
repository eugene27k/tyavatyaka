import 'dotenv/config';

import { buildApp } from './app';
import { loadEnv } from './config/env';
import { closeDb } from './db/client';
import { closeRateLimitRedis } from './lib/rateLimitStore';

/**
 * Process entrypoint: validate env, build the app, listen, and shut down
 * gracefully on SIGTERM/SIGINT (so in-flight requests drain and resources are
 * released cleanly under Docker/ECS).
 */
async function main(): Promise<void> {
  const env = loadEnv();
  const app = await buildApp(env);

  let closing = false;
  const shutdown = async (signal: string): Promise<void> => {
    if (closing) {
      // Second signal during drain — ignore so we don't abort the very
      // requests graceful shutdown is protecting.
      return;
    }
    closing = true;
    app.log.info({ signal }, 'shutting down');

    // Watchdog: if close() hangs on a stuck socket, force-exit non-zero rather
    // than wait for the orchestrator's SIGKILL.
    const watchdog = setTimeout(() => {
      app.log.error('graceful shutdown timed out — forcing exit');
      process.exit(1);
    }, 10_000);
    watchdog.unref();

    try {
      await app.close();
      await closeDb();
      await closeRateLimitRedis();
      clearTimeout(watchdog);
      process.exit(0);
    } catch (err) {
      app.log.error({ err }, 'error during shutdown');
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));

  try {
    await app.listen({ port: env.PORT, host: env.HOST });
  } catch (err) {
    app.log.error({ err }, 'failed to start server');
    process.exit(1);
  }
}

// Only auto-start when run directly, so importing this module (e.g. in tests)
// is side-effect-free.
if (require.main === module) {
  void main();
}
