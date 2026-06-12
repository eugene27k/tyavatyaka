import { ApiRequestError } from '@/lib/api';
import { decodeJwtSub, resolveLaunch, resolveStartRoute } from '@/lib/session';
import * as authApi from '@/lib/authApi';
import * as legalApi from '@/lib/legalApi';
import * as storage from '@/lib/secureStorage';

jest.mock('@/lib/secureStorage');
jest.mock('@/lib/authApi');
jest.mock('@/lib/legalApi');

const getToken = storage.getToken as jest.MockedFunction<typeof storage.getToken>;
const getRefreshToken = storage.getRefreshToken as jest.MockedFunction<
  typeof storage.getRefreshToken
>;
const setTokens = storage.setTokens as jest.MockedFunction<typeof storage.setTokens>;
const clearToken = storage.clearToken as jest.MockedFunction<typeof storage.clearToken>;
const refreshSession = authApi.refreshSession as jest.MockedFunction<typeof authApi.refreshSession>;
const getConsentStatus = legalApi.getConsentStatus as jest.MockedFunction<
  typeof legalApi.getConsentStatus
>;

describe('resolveStartRoute (E1-S12)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setTokens.mockResolvedValue(undefined);
    clearToken.mockResolvedValue(undefined);
  });

  it('routes a fresh install (no access token) to Welcome without refreshing', async () => {
    getToken.mockResolvedValue(null);
    const decision = await resolveStartRoute();
    expect(decision).toEqual({ route: 'Welcome', userId: null });
    expect(refreshSession).not.toHaveBeenCalled();
  });

  it('silently refreshes a valid session and routes to Main with rotated tokens', async () => {
    getToken.mockResolvedValue('access-old');
    getRefreshToken.mockResolvedValue('refresh-old');
    refreshSession.mockResolvedValue({
      accessToken: 'access-new',
      refreshToken: 'refresh-new',
      userId: 'u-1',
    });

    const decision = await resolveStartRoute();

    expect(refreshSession).toHaveBeenCalledWith('refresh-old');
    expect(setTokens).toHaveBeenCalledWith('access-new', 'refresh-new');
    expect(decision).toEqual({ route: 'Main', userId: 'u-1' });
  });

  it('clears tokens and routes to Welcome when the refresh token is rejected', async () => {
    getToken.mockResolvedValue('access-old');
    getRefreshToken.mockResolvedValue('refresh-revoked');
    refreshSession.mockRejectedValue(
      new ApiRequestError(401, { error: 'Invalid refresh token', code: 'REFRESH_INVALID' }),
    );

    const decision = await resolveStartRoute();

    expect(clearToken).toHaveBeenCalled();
    expect(decision).toEqual({ route: 'Welcome', userId: null });
  });

  it('flags a remote-lock revocation so Welcome can explain it', async () => {
    getToken.mockResolvedValue('access-old');
    getRefreshToken.mockResolvedValue('refresh-revoked');
    refreshSession.mockRejectedValue(
      new ApiRequestError(401, { error: 'Session ended for security', code: 'REFRESH_REVOKED' }),
    );

    const decision = await resolveStartRoute();

    expect(clearToken).toHaveBeenCalled();
    expect(decision).toEqual({ route: 'Welcome', userId: null, notice: 'revoked' });
  });

  it('stays in the app optimistically on a network error (offline)', async () => {
    getToken.mockResolvedValue('access-old');
    getRefreshToken.mockResolvedValue('refresh-old');
    refreshSession.mockRejectedValue(new TypeError('Network request failed'));

    const decision = await resolveStartRoute();

    expect(clearToken).not.toHaveBeenCalled();
    expect(decision).toEqual({ route: 'Main', userId: null });
  });

  it('falls back to Main when an access token exists but no refresh token', async () => {
    getToken.mockResolvedValue('access-only');
    getRefreshToken.mockResolvedValue(null);

    const decision = await resolveStartRoute();

    expect(refreshSession).not.toHaveBeenCalled();
    // 'access-only' is not a JWT → userId can't be recovered → null.
    expect(decision).toEqual({ route: 'Main', userId: null });
  });

  it('recovers userId from the access-token JWT on the no-refresh path', async () => {
    getToken.mockResolvedValue(makeJwt('u-42'));
    getRefreshToken.mockResolvedValue(null);

    const decision = await resolveStartRoute();

    expect(decision).toEqual({ route: 'Main', userId: 'u-42' });
  });
});

/** Build a JWT-shaped string with a base64url payload (no Buffer/atob). */
function makeJwt(sub: string): string {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const s = JSON.stringify({ sub });
  let payload = '';
  for (let i = 0; i < s.length; i += 3) {
    const b0 = s.charCodeAt(i);
    const b1 = i + 1 < s.length ? s.charCodeAt(i + 1) : 0;
    const b2 = i + 2 < s.length ? s.charCodeAt(i + 2) : 0;
    payload += A.charAt(b0 >> 2) + A.charAt(((b0 & 3) << 4) | (b1 >> 4));
    if (i + 1 < s.length) payload += A.charAt(((b1 & 15) << 2) | (b2 >> 6));
    if (i + 2 < s.length) payload += A.charAt(b2 & 63);
  }
  return `header.${payload}.sig`;
}

describe('decodeJwtSub (E1-S12)', () => {
  it('extracts the sub claim from a JWT', () => {
    expect(decodeJwtSub(makeJwt('abc-123'))).toBe('abc-123');
  });

  it('returns null for a non-JWT or malformed token', () => {
    expect(decodeJwtSub('not-a-jwt')).toBeNull();
    expect(decodeJwtSub('')).toBeNull();
  });
});

describe('resolveLaunch (E1-S13 consent check)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setTokens.mockResolvedValue(undefined);
    clearToken.mockResolvedValue(undefined);
  });

  it('does not check consent for a signed-out user', async () => {
    getToken.mockResolvedValue(null);
    const decision = await resolveLaunch();
    expect(decision).toEqual({ route: 'Welcome', userId: null });
    expect(getConsentStatus).not.toHaveBeenCalled();
  });

  it('routes a current-consent user straight to Main', async () => {
    getToken.mockResolvedValue('a');
    getRefreshToken.mockResolvedValue('r');
    refreshSession.mockResolvedValue({ accessToken: 'a2', refreshToken: 'r2', userId: 'u-1' });
    getConsentStatus.mockResolvedValue({
      currentVersion: '1.0',
      needsReacceptance: false,
      changeSummaryUk: null,
    });

    expect(await resolveLaunch()).toEqual({ route: 'Main', userId: 'u-1' });
  });

  it('routes to ConsentUpdate (with summary) when re-acceptance is needed', async () => {
    getToken.mockResolvedValue('a');
    getRefreshToken.mockResolvedValue('r');
    refreshSession.mockResolvedValue({ accessToken: 'a2', refreshToken: 'r2', userId: 'u-1' });
    getConsentStatus.mockResolvedValue({
      currentVersion: '2.0',
      needsReacceptance: true,
      changeSummaryUk: '- Оновили дані',
    });

    expect(await resolveLaunch()).toEqual({
      route: 'ConsentUpdate',
      userId: 'u-1',
      consent: { version: '2.0', changeSummaryUk: '- Оновили дані' },
    });
  });

  it('does not block entry when the consent check fails (offline)', async () => {
    getToken.mockResolvedValue('a');
    getRefreshToken.mockResolvedValue('r');
    refreshSession.mockResolvedValue({ accessToken: 'a2', refreshToken: 'r2', userId: 'u-1' });
    getConsentStatus.mockRejectedValue(new Error('network'));

    expect(await resolveLaunch()).toEqual({ route: 'Main', userId: 'u-1' });
  });

  it('propagates a revoked-session notice through to the launch decision', async () => {
    getToken.mockResolvedValue('a');
    getRefreshToken.mockResolvedValue('r');
    refreshSession.mockRejectedValue(
      new ApiRequestError(401, { error: 'Session ended for security', code: 'REFRESH_REVOKED' }),
    );

    expect(await resolveLaunch()).toEqual({ route: 'Welcome', userId: null, notice: 'revoked' });
    expect(getConsentStatus).not.toHaveBeenCalled();
  });
});
