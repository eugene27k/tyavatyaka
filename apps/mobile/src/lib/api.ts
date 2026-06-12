import Constants from 'expo-constants';

import { getToken } from './secureStorage';

/**
 * Minimal API client for the Тяватяка backend.
 *
 * Base URL resolves from the Expo `extra.apiBaseUrl` (set per-env later, E0-S7),
 * falling back to the local dev gateway. On a real device the loopback host
 * won't resolve — that's wired with EAS env config when device builds land.
 */
const DEFAULT_BASE_URL = 'http://localhost:3000';

function baseUrl(): string {
  const fromConfig = (Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined)
    ?.apiBaseUrl;
  return fromConfig ?? DEFAULT_BASE_URL;
}

export interface ApiError {
  error: string;
  code: string;
  request_id?: string;
}

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, body: ApiError) {
    super(body.error);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = body.code;
  }
}

/**
 * POST JSON to `path`. Throws `ApiRequestError` (with the backend's stable
 * `code`) on non-2xx so callers can branch on `err.code` / `err.status`.
 */
export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  return postJson<T>(path, body, {});
}

/**
 * POST JSON with the stored access token as `Authorization: Bearer`. Use for
 * routes behind `requireAuth` (consent, profile, …). Throws if no token is
 * stored (caller must be signed in).
 */
export async function apiPostAuthed<T>(path: string, body: unknown): Promise<T> {
  const token = await getToken();
  if (!token) {
    throw new ApiRequestError(401, { error: 'Not signed in', code: 'NO_TOKEN' });
  }
  return postJson<T>(path, body, { Authorization: `Bearer ${token}` });
}

async function postJson<T>(
  path: string,
  body: unknown,
  extraHeaders: Record<string, string>,
): Promise<T> {
  const res = await fetch(`${baseUrl()}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  const json = text ? (JSON.parse(text) as unknown) : {};

  if (!res.ok) {
    const errBody = json as Partial<ApiError>;
    const apiError: ApiError = {
      error: errBody.error ?? 'Request failed',
      code: errBody.code ?? 'UNKNOWN',
      ...(errBody.request_id ? { request_id: errBody.request_id } : {}),
    };
    throw new ApiRequestError(res.status, apiError);
  }
  return json as T;
}
