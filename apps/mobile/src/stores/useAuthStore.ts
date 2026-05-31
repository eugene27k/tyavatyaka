import { create } from 'zustand';

/**
 * Skeleton auth store for E0-S1.
 *
 * Real auth (email + 6-digit OTP, JWT, refresh tokens) is implemented in E1-S3.
 * No persistence middleware here — `expo-secure-store` integration comes with E1-S3.
 *
 * @see _bmad-output/planning-artifacts/epics/.../epics.md → E0-S1 AC #3, E1-S3
 */
export interface AuthState {
  isAuthenticated: boolean;
  setAuthenticated: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  setAuthenticated: (value) => set({ isAuthenticated: value }),
}));
