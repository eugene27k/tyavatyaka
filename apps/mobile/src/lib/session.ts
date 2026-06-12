import { ApiRequestError } from './api';
import { refreshSession } from './authApi';
import { clearToken, getRefreshToken, getToken, setTokens } from './secureStorage';

export type StartRoute = 'Main' | 'Welcome';

export interface StartDecision {
  route: StartRoute;
  userId: string | null;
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
