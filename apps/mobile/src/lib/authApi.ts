import { apiPost } from './api';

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
