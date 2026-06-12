import { loadEnv } from '../config/env';

describe('loadEnv', () => {
  it('applies defaults for a minimal valid env', () => {
    const env = loadEnv({ NODE_ENV: 'test' });
    expect(env.NODE_ENV).toBe('test');
    expect(env.PORT).toBe(3000);
    expect(env.LOG_LEVEL).toBe('info');
  });

  it('coerces PORT from string to number', () => {
    const env = loadEnv({ NODE_ENV: 'test', PORT: '8080' });
    expect(env.PORT).toBe(8080);
  });

  it('defaults NODE_ENV to development when absent', () => {
    const env = loadEnv({});
    expect(env.NODE_ENV).toBe('development');
  });

  it('throws on an invalid NODE_ENV', () => {
    expect(() => loadEnv({ NODE_ENV: 'staging' })).toThrow(/Invalid environment/);
  });

  it('throws on a non-numeric PORT', () => {
    expect(() => loadEnv({ NODE_ENV: 'test', PORT: 'not-a-number' })).toThrow(
      /Invalid environment/,
    );
  });

  it('throws on an out-of-range PORT', () => {
    expect(() => loadEnv({ NODE_ENV: 'test', PORT: '70000' })).toThrow(/Invalid environment/);
  });

  it('defaults DATABASE_URL to the local Postgres in development/test', () => {
    expect(loadEnv({ NODE_ENV: 'test' }).DATABASE_URL).toMatch(/localhost:5433/);
    expect(loadEnv({ NODE_ENV: 'development' }).DATABASE_URL).toMatch(/localhost:5433/);
  });

  it('requires DATABASE_URL (fail-fast) when NODE_ENV=production', () => {
    expect(() => loadEnv({ NODE_ENV: 'production' })).toThrow(/DATABASE_URL is required/);
  });

  it('uses an explicitly provided DATABASE_URL in production', () => {
    const url = 'postgres://u:p@db.prod.internal:5432/app';
    // JWT_SECRET is also required in production (E1-S3) — provide both.
    expect(
      loadEnv({ NODE_ENV: 'production', DATABASE_URL: url, JWT_SECRET: 'prod-secret' })
        .DATABASE_URL,
    ).toBe(url);
  });

  it('requires JWT_SECRET (fail-fast) when NODE_ENV=production (E1-S3)', () => {
    const url = 'postgres://u:p@db.prod.internal:5432/app';
    expect(() => loadEnv({ NODE_ENV: 'production', DATABASE_URL: url })).toThrow(
      /JWT_SECRET is required/,
    );
  });

  it('defaults JWT_SECRET in development/test', () => {
    expect(loadEnv({ NODE_ENV: 'test' }).JWT_SECRET).toBeTruthy();
  });

  it('rejects an empty DATABASE_URL', () => {
    expect(() => loadEnv({ NODE_ENV: 'test', DATABASE_URL: '' })).toThrow(/Invalid environment/);
  });
});
