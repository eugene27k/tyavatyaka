import { ApiRequestError } from './api';
import { refreshSession } from './authApi';
import { getConsentStatus } from './legalApi';
import { clearToken, getRefreshToken, getToken, setTokens } from './secureStorage';

export type StartRoute = 'Main' | 'Welcome';

/** Why a session ended — drives the Welcome banner. 'revoked' = remote lock (E1-S11). */
export type SessionNotice = 'revoked';

export interface StartDecision {
  route: StartRoute;
  userId: string | null;
  notice?: SessionNotice;
}

const B64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Decode a base64url string to a latin1 byte-string (no atob/Buffer dependency). */
function base64UrlDecode(input: string): string {
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/');
  let bits = 0;
  let value = 0;
  let out = '';
  for (const ch of b64) {
    if (ch === '=') break;
    const idx = B64_ALPHABET.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 6) | idx;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out += String.fromCharCode((value >> bits) & 0xff);
    }
  }
  return out;
}

/**
 * Read the `sub` claim from a JWT WITHOUT verifying it — used only to hydrate the
 * in-memory userId when we can't refresh (offline / missing refresh token). The
 * token itself stays the source of truth for API auth; this is display/scoping
 * convenience. Returns null on any malformed input. (`sub` is an ASCII UUID, so
 * the latin1 decode is sufficient.)
 */
export function decodeJwtSub(token: string): string | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const json = JSON.parse(base64UrlDecode(payload)) as { sub?: unknown };
    return typeof json.sub === 'string' ? json.sub : null;
  } catch {
    return null;
  }
}

export type LaunchRoute = 'Main' | 'Welcome' | 'ConsentUpdate';

export interface LaunchDecision {
  route: LaunchRoute;
  userId: string | null;
  /** Present only when route === 'ConsentUpdate'. */
  consent?: { version: string; changeSummaryUk: string | null };
  notice?: SessionNotice;
}

/**
 * Decide where a returning user lands on launch (E1-S12). Kept separate from the
 * Splash screen so the branching is unit-testable without timers.
 *
 * - No access token → Welcome (fresh install / signed out).
 * - Tokens present, silent refresh succeeds → Main (rotated tokens persisted).
 * - Refresh rejected (expired/revoked → `ApiRequestError`) → clear tokens → Welcome.
 * - Network/transient error (offline) → optimistic Main; the still-valid access
 *   token works offline, and any later API 401 will sign the user out then.
 */
export async function resolveStartRoute(): Promise<StartDecision> {
  const access = await getToken();
  if (!access) return { route: 'Welcome', userId: null };

  const refresh = await getRefreshToken();
  // Presence fallback: access token but no refresh token. Hydrate userId from the
  // access token rather than nulling it.
  if (!refresh) return { route: 'Main', userId: decodeJwtSub(access) };

  try {
    const tokens = await refreshSession(refresh);
    await setTokens(tokens.accessToken, tokens.refreshToken);
    return { route: 'Main', userId: tokens.userId };
  } catch (err) {
    if (err instanceof ApiRequestError) {
      // Expired / revoked refresh token → fully signed out.
      await clearToken();
      // A remote account lock (E1-S11) → tell the user it was a security action.
      if (err.code === 'REFRESH_REVOKED') {
        return { route: 'Welcome', userId: null, notice: 'revoked' };
      }
      return { route: 'Welcome', userId: null };
    }
    // Offline / transient — keep the user in the app optimistically, with the
    // userId recovered from the still-valid access token.
    return { route: 'Main', userId: decodeJwtSub(access) };
  }
}

/**
 * Full launch decision (E1-S12 + E1-S13): resolve the session, then — for a
 * signed-in user — check whether updated legal docs require re-acceptance before
 * the app. A failed consent check (offline/error) does NOT block entry.
 */
export async function resolveLaunch(): Promise<LaunchDecision> {
  const base = await resolveStartRoute();
  if (base.route !== 'Main') {
    return base.notice
      ? { route: base.route, userId: base.userId, notice: base.notice }
      : { route: base.route, userId: base.userId };
  }
  try {
    const status = await getConsentStatus();
    if (status.needsReacceptance) {
      return {
        route: 'ConsentUpdate',
        userId: base.userId,
        consent: { version: status.currentVersion, changeSummaryUk: status.changeSummaryUk },
      };
    }
  } catch {
    // Tolerate a failed check — don't lock the user out over consent status.
  }
  return { route: 'Main', userId: base.userId };
}
