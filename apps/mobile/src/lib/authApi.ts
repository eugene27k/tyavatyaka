import { apiPost, apiPostAuthed } from './api';

/** Backend token response shape (snake_case from the API). */
interface TokenResponse {
  access_token: string;
  refresh_token: string;
  access_token_expires_in: number;
  refresh_token_expires_in: number;
  user_id: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  userId: string;
}

/** Client-side email shape check (E1-S3 AC #2 — mirrors the server regex). */
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

/** Request an OTP for `email` (E1-S3 AC #3). Always succeeds (202) server-side. */
export async function requestOtp(email: string): Promise<void> {
  await apiPost('/api/v1/auth/otp/request', { email: email.trim() });
}

/** Verify an OTP code → tokens (E1-S3 AC #6). Throws ApiRequestError on failure. */
export async function verifyOtp(email: string, code: string): Promise<AuthTokens> {
  const res = await apiPost<TokenResponse>('/api/v1/auth/otp/verify', {
    email: email.trim(),
    code,
  });
  return {
    accessToken: res.access_token,
    refreshToken: res.refresh_token,
    userId: res.user_id,
  };
}

/**
 * Exchange a refresh token for a rotated token pair (E1-S12 silent refresh).
 * Throws `ApiRequestError` (status 401, code `REFRESH_INVALID`) when the refresh
 * token is expired/revoked — callers use that to distinguish "signed out" from a
 * transient network error.
 */
export async function refreshSession(refreshToken: string): Promise<AuthTokens> {
  const res = await apiPost<TokenResponse>('/api/v1/auth/refresh', {
    refresh_token: refreshToken,
  });
  return {
    accessToken: res.access_token,
    refreshToken: res.refresh_token,
    userId: res.user_id,
  };
}

export interface ConsentInput {
  terms: boolean;
  medicalDisclaimer: boolean;
  /** Omit to keep the user's existing marketing preference (E1-S13 re-acceptance). */
  marketingEmails?: boolean;
}

/** Record GDPR consent (E1-S4 AC #4). Requires a valid access token. */
export async function recordConsent(input: ConsentInput): Promise<void> {
  await apiPostAuthed('/api/v1/users/me/consent', {
    consent_terms: input.terms,
    consent_medical_disclaimer: input.medicalDisclaimer,
    // Only send marketing when explicitly set; the backend carries forward the
    // prior value when this key is absent (avoids silently revoking an opt-in).
    ...(input.marketingEmails !== undefined
      ? { consent_marketing_emails: input.marketingEmails }
      : {}),
  });
}

/** Delete the current account (E1-S4 AC #5 "Не погоджуюсь"). Requires a token. */
export async function deleteAccount(): Promise<void> {
  await apiPostAuthed('/api/v1/users/me/delete', {});
}
