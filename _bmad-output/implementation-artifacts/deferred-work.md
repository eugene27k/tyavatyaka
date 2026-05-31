# Deferred Work

Running log of work consciously deferred during implementation/review, with the
story that should pick it up. Review before starting each new sprint.

## Deferred from: code review of story 0-1-expo-project-bootstrap (2026-06-01)

- **AC #8 device verification (HIGH)** — Launch the app on iOS Simulator (iPhone 15 Pro, iOS 17+) and Android Emulator (Pixel 6, Android 14 / API 34), confirm WelcomeScreen renders with a clean console (no red/yellow box), and attach screenshots to `_bmad-output/implementation-artifacts/screenshots/0-1-{ios,android}.png`. Deferred because E0-S1 was implemented on a Windows host with no macOS access (decision Q1=a). The JS bundle was verified via `expo export` for both platforms (756 iOS / 753 Android modules, clean). **Owner: Eugene. Does NOT block E0-S2.**
- **secureStorage real-secure-storage verification (MEDIUM)** — The E0-S1 test mocks `expo-secure-store` with an in-memory Map, so it verifies the wrapper's call-through plumbing but NOT that the real iOS Keychain / Android EncryptedSharedPreferences persists. Verify on a real device/simulator. **Owner: E1-S3 (or Eugene's device pass).**
- **expo-secure-store input guarding (MEDIUM)** — The wrapper has no validation for: empty-string token (Android SecureStore behavior differs), oversized value (iOS Keychain item-size limit — JWTs can exceed it), device without secure hardware (older Android), and no distinction between "no token" and "read error" (both return null). Add typed-result error handling + size strategy. **Owner: E1-S3 (real token lifecycle).**
- **`pnpm -r run` silent no-op gate (MEDIUM, latent)** — `pnpm -r run test|lint|typecheck` exits 0 when NO workspace defines the script. Harmless today (mobile has all three), but once `apps/backend` gets a package.json in E0-S2 without (say) a `test` script, the CI gate could report green while running zero tests. Add a guard (assert non-zero test count / explicit per-package stub scripts / `--filter` allowlist) when CI is built. **Owner: E0-S4 (CI/CD pipeline).**
