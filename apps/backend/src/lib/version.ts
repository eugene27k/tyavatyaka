import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Read the backend package version at runtime.
 *
 * Read from disk rather than `import`-ing package.json so the file stays outside
 * `rootDir` (tsc would reject the import). `__dirname` is `<root>/src/lib` under
 * tsx (dev) and `<root>/dist/lib` after build — `../../package.json` lands on
 * `apps/backend/package.json` in both (and `/app/package.json` in Docker, where
 * the build copies it to `/app`).
 *
 * Failures degrade to '0.0.0' (cached) rather than throwing — `getVersion()` is
 * called from the /health handler, which gates the Docker HEALTHCHECK; a missing
 * or corrupt package.json must not 500 the liveness probe.
 */
let cached: string | null = null;

export function getVersion(): string {
  if (cached !== null) {
    return cached;
  }
  try {
    const pkgPath = join(__dirname, '..', '..', 'package.json');
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as { version?: string };
    // `||` (not `??`) so an empty-string version also falls back.
    cached = pkg.version || '0.0.0';
  } catch {
    cached = '0.0.0';
  }
  return cached;
}
