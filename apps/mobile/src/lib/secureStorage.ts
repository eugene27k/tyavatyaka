import * as SecureStore from 'expo-secure-store';

/**
 * Token storage on the device Keychain (iOS) / EncryptedSharedPreferences
 * (Android) via expo-secure-store (E1-S3 AC #11).
 *
 * `auth_token` is the access JWT (also used by SplashScreen for presence-based
 * routing); `refresh_token` is the long-lived rotation token. Stored separately
 * so refresh can replace the access token without touching the refresh token.
 */
const ACCESS_TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

export async function setToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
}

export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export async function setRefreshToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
}

export async function getRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

/** Persist both tokens from a successful verify/refresh response. */
export async function setTokens(accessToken: string, refreshToken: string): Promise<void> {
  await setToken(accessToken);
  await setRefreshToken(refreshToken);
}

/** Clear all auth tokens (logout / device-lock / 401). */
export async function clearToken(): Promise<void> {
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}
