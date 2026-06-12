import jwt from 'jsonwebtoken';

import { loadEnv } from '../config/env';

/** Access-token TTL: 30 days (E1-S3 AC #10). */
export const ACCESS_TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60;
/** Refresh-token TTL: 90 days (E1-S3 AC #10). */
export const REFRESH_TOKEN_TTL_SECONDS = 90 * 24 * 60 * 60;

export interface AccessTokenClaims {
  sub: string; // user id
  iat: number; // issued-at (seconds) — used by the lock kill-switch (E1-S11)
}

/** Sign a 30-day access JWT for a user. `iat` is added automatically by the lib. */
export function signAccessToken(userId: string): string {
  const env = loadEnv();
  return jwt.sign({ sub: userId }, env.JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    issuer: 'tyavatyaka',
  });
}

/**
 * Verify + decode an access JWT. Returns the claims (incl. `iat`), or `null` on
 * any failure (expired, malformed, bad signature) — callers treat null as
 * unauthenticated.
 */
export function verifyAccessToken(token: string): AccessTokenClaims | null {
  const env = loadEnv();
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, { issuer: 'tyavatyaka' });
    if (
      typeof decoded === 'object' &&
      decoded !== null &&
      typeof decoded.sub === 'string' &&
      typeof decoded.iat === 'number'
    ) {
      return { sub: decoded.sub, iat: decoded.iat };
    }
    return null;
  } catch {
    return null;
  }
}
