import * as SecureStore from 'expo-secure-store';

/**
 * Thin wrapper around expo-secure-store for E0-S1 smoke verification.
 *
 * Real auth-token lifecycle (set/get/clear on login/logout, refresh-token rotation)
 * is implemented in E1-S3. For now we expose a single key/value pair to prove the
 * Keychain (iOS) / EncryptedSharedPreferences (Android) wiring works end-to-end.
 *
 * @see _bmad-output/planning-artifacts/epics/.../epics.md → E0-S1 AC #4
 */
const AUTH_TOKEN_KEY = 'auth_token';

export async function setToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
}

export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(AUTH_TOKEN_KEY);
}

export async function clearToken(): Promise<void> {
  await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
}
