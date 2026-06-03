import 'dotenv/config';

import { buildApp } from './app';
import { loadEnv } from './config/env';
import { closeDb } from './db/client';

/**
 * Process entrypoint: validate env, build the app, listen, and shut down
 * gracefully on SIGTERM/SIGINT (so in-flight requests drain and the port is
 * released cleanly under Docker/ECS).
 */
async function main(): Promise<void> {
  const env = loadEnv();
  const app = await buildApp(env);

  const shutdown = async (signal: string): Promise<void> => {
    app.log.info({ signal }, 'shutting down');
    await app.close();
    await closeDb();
    process.exit(0);
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));

  try {
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
  } catch (err) {
    app.log.error({ err }, 'failed to start server');
    process.exit(1);
  }
}

void main();
