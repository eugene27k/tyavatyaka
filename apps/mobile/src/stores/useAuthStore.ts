import { create } from 'zustand';

import { setTokens, clearToken } from '@/lib/secureStorage';
import type { AuthTokens } from '@/lib/authApi';

/**
 * Auth state (E1-S3). `isAuthenticated` drives navigation; `userId` is the
 * verified user. `signIn` persists tokens to secure storage AND flips state;
 * `signOut` clears both. Tokens themselves live in secure storage (Keychain /
 * EncryptedSharedPreferences), not in this in-memory store.
 */
export interface AuthState {
  isAuthenticated: boolean;
  userId: string | null;
  /** Persist tokens (secure storage) + mark authenticated. */
  signIn: (tokens: AuthTokens) => Promise<void>;
  /** Clear tokens + mark unauthenticated. */
  signOut: () => Promise<void>;
  /** Low-level setter (used by Splash on returning-user routing). Optionally hydrates userId. */
  setAuthenticated: (value: boolean, userId?: string | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  userId: null,
  signIn: async (tokens) => {
    await setTokens(tokens.accessToken, tokens.refreshToken);
    set({ isAuthenticated: true, userId: tokens.userId });
  },
  signOut: async () => {
    await clearToken();
    set({ isAuthenticated: false, userId: null });
  },
  setAuthenticated: (value, userId) =>
    set(userId === undefined ? { isAuthenticated: value } : { isAuthenticated: value, userId }),
}));
