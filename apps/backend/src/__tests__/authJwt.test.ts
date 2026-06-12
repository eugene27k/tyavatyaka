import jwt from 'jsonwebtoken';

import { signAccessToken, verifyAccessToken, ACCESS_TOKEN_TTL_SECONDS } from '../auth/jwt';

// JWT_SECRET defaults to the dev secret under NODE_ENV=test (env.ts).
beforeAll(() => {
  process.env.NODE_ENV = 'test';
});

describe('auth jwt', () => {
  it('signs an access token whose sub round-trips through verify', () => {
    const token = signAccessToken('user-123');
    const claims = verifyAccessToken(token);
    expect(claims?.sub).toBe('user-123');
  });

  it('rejects a tampered/garbage token (returns null, no throw)', () => {
    expect(verifyAccessToken('not.a.jwt')).toBeNull();
    expect(verifyAccessToken('')).toBeNull();
  });

  it('rejects a token signed with a different secret', () => {
    const foreign = jwt.sign({ sub: 'user-123' }, 'some-other-secret', { issuer: 'tyavatyaka' });
    expect(verifyAccessToken(foreign)).toBeNull();
  });

  it('rejects a token with the wrong issuer', () => {
    const wrongIssuer = jwt.sign({ sub: 'user-123' }, 'dev-insecure-jwt-secret-not-for-prod', {
      issuer: 'someone-else',
    });
    expect(verifyAccessToken(wrongIssuer)).toBeNull();
  });

  it('uses the 30-day access TTL constant', () => {
    expect(ACCESS_TOKEN_TTL_SECONDS).toBe(30 * 24 * 60 * 60);
  });
});
