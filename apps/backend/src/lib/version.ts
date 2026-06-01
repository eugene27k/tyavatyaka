import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Read the backend package version at runtime.
 *
 * We read from disk rather than `import`-ing package.json so the file stays
 * outside `rootDir` (tsc would otherwise reject the import). `__dirname`
 * resolves to `<root>/src/lib` under tsx (dev) and `<root>/dist/lib` after
 * build — `../../package.json` lands on `apps/backend/package.json` in both.
 */
let cached: string | null = null;

export function getVersion(): string {
  if (cached !== null) {
    return cached;
  }
  const pkgPath = join(__dirname, '..', '..', 'package.json');
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as { version?: string };
  cached = pkg.version ?? '0.0.0';
  return cached;
}
