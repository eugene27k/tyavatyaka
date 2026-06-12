/**
 * Push-device validation (E1-S8). Pure + DB-free. A device registration carries
 * a non-empty push token and a platform ('ios' | 'android'). The token is stored
 * verbatim (it's an opaque FCM/APNs handle, not a secret to hash).
 */

export const PLATFORMS = ['ios', 'android'] as const;
export type Platform = (typeof PLATFORMS)[number];

export const PUSH_TOKEN_MAX = 512;

export interface DeviceInput {
  pushToken: string;
  platform: Platform;
}

export type DeviceValidation =
  | { ok: true; value: DeviceInput }
  | { ok: false; error: string; code: string };

function isPlatform(v: unknown): v is Platform {
  return typeof v === 'string' && (PLATFORMS as readonly string[]).includes(v);
}

export function validateDeviceInput(body: unknown): DeviceValidation {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, error: 'Request body must be an object', code: 'VALIDATION_ERROR' };
  }
  const b = body as Record<string, unknown>;

  if (typeof b.push_token !== 'string' || b.push_token.trim().length === 0) {
    return { ok: false, error: 'push_token is required', code: 'VALIDATION_ERROR' };
  }
  const pushToken = b.push_token.trim();
  if (pushToken.length > PUSH_TOKEN_MAX) {
    return { ok: false, error: 'push_token is too long', code: 'VALIDATION_ERROR' };
  }

  if (!isPlatform(b.platform)) {
    return { ok: false, error: 'platform must be ios or android', code: 'VALIDATION_ERROR' };
  }

  return { ok: true, value: { pushToken, platform: b.platform } };
}
