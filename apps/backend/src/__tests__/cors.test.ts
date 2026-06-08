import { parseCorsOrigin } from '../config/env';

describe('parseCorsOrigin', () => {
  it('returns true (reflect any) for "*"', () => {
    expect(parseCorsOrigin('*')).toBe(true);
  });

  it('trims surrounding whitespace around "*"', () => {
    expect(parseCorsOrigin('  *  ')).toBe(true);
  });

  it('splits a comma-separated allow-list into a trimmed array', () => {
    expect(parseCorsOrigin('https://a.com, https://b.com')).toEqual([
      'https://a.com',
      'https://b.com',
    ]);
  });

  it('drops empty entries', () => {
    expect(parseCorsOrigin('https://a.com,,')).toEqual(['https://a.com']);
  });
});
