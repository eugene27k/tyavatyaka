import jwt from 'jsonwebtoken';

import { loadEnv } from '../config/env';

/** Access-token TTL: 30 days (E1-S3 AC #10). */
export const ACCESS_TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60;
/** Refresh-token TTL: 90 days (E1-S3 AC #10). */
export const REFRESH_TOKEN_TTL_SECONDS = 90 * 24 * 60 * 60;

export interface AccessTokenClaims {
  sub: string; // user id
}

/** Sign a 30-day access JWT for a user. */
export function signAccessToken(userId: string): string {
  const env = loadEnv();
  return jwt.sign({ sub: userId } satisfies AccessTokenClaims, env.JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    issuer: 'tyavatyaka',
  });
}

/**
 * Verify + decode an access JWT. Returns the claims, or `null` on any failure
 * (expired, malformed, bad signature) — callers treat null as unauthenticated.
 */
export function verifyAccessToken(token: string): AccessTokenClaims | null {
  const env = loadEnv();
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, { issuer: 'tyavatyaka' });
    if (typeof decoded === 'object' && decoded !== null && typeof decoded.sub === 'string') {
      return { sub: decoded.sub };
    }
    return null;
  } catch {
    return null;
  }
}
