import { getVersion } from '../lib/version';

describe('getVersion', () => {
  it('returns a non-empty version string from package.json', () => {
    const v = getVersion();
    expect(typeof v).toBe('string');
    expect(v.length).toBeGreaterThan(0);
  });

  it('returns the same cached value on repeat calls', () => {
    expect(getVersion()).toBe(getVersion());
  });
});
