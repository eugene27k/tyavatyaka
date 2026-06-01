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
    expect(() => loadEnv({ NODE_ENV: 'test', PORT: '70000' })).toThrow(
      /Invalid environment/,
    );
  });
});
