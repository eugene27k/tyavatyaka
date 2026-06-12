import { ApiRequestError } from './api';
import { refreshSession } from './authApi';
import { getConsentStatus } from './legalApi';
import { clearToken, getRefreshToken, getToken, setTokens } from './secureStorage';

export type StartRoute = 'Main' | 'Welcome';

export interface StartDecision {
  route: StartRoute;
  userId: string | null;
}

export type LaunchRoute = 'Main' | 'Welcome' | 'ConsentUpdate';

export interface LaunchDecision {
  route: LaunchRoute;
  userId: string | null;
  /** Present only when route === 'ConsentUpdate'. */
  consent?: { version: string; changeSummaryUk: string | null };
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
  if (!refresh) return { route: 'Main', userId: null }; // presence fallback

  try {
    const tokens = await refreshSession(refresh);
    await setTokens(tokens.accessToken, tokens.refreshToken);
    return { route: 'Main', userId: tokens.userId };
  } catch (err) {
    if (err instanceof ApiRequestError) {
      // Expired / revoked refresh token → fully signed out.
      await clearToken();
      return { route: 'Welcome', userId: null };
    }
    // Offline / transient — keep the user in the app optimistically.
    return { route: 'Main', userId: null };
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
    return { route: base.route, userId: base.userId };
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
