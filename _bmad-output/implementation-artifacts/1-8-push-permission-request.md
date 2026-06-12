# Story 1.8: Запит дозволу на push-нотифікації (push permission)

Status: review

<!-- v1.0 2026-06-12 | Epic E1 | Sprint S1 | Backend + mobile both done. -->

## Story

As a **mom**, I want **to control whether I get reminders**, so that **the app
isn't intrusive** (medium risk: iOS policy).

## Acceptance Criteria (epics.md §E1-S8)

- **AC #1 — After concerns → push explainer screen:** value text + «Дозволити нагадування» (primary) + «Поки що ні» (skip link). ✅
- **AC #2 — «Дозволити нагадування» → native iOS/Android permission dialog.** ✅ via `expo-notifications` (`requestPermissionsAsync`).
- **AC #3 — Granted → FCM/APNs token in DB (`user_devices`).** ✅ `getDevicePushTokenAsync` → `POST /me/devices` (upsert).
- **AC #4 — Declined → continue without push; can enable later in Settings.** ✅ both paths reach Main; permanent denial points to Settings.
- **AC #5 — Daily check-in push (E5) only if `notifications_enabled: true`.** ✅ flag added on `users`, set true on token registration (E5 reads it).

## What was DONE

### Backend (verified: typecheck/lint/100 unit tests/build green)

- [x] **Schema:** `db/schema/devices.ts` `user_devices` (user_id FK cascade, `push_token` UNIQUE, platform, timestamps); `users.notifications_enabled` boolean default false. Migration `0007_user_devices.sql` (new table + column + FK).
- [x] **Validation** (`users/device.ts`, pure/DB-free): `validateDeviceInput` — non-empty token (≤512), platform ∈ {ios, android}, trims. `PLATFORMS` single source.
- [x] **Route** (`routes/users.ts`): `POST /me/devices` (requireAuth) → validate → **upsert by push_token** (`onConflictDoUpdate`, so a token re-seen after reinstall re-points to the current user — AC edge) → set `users.notifications_enabled = true`.
- [x] **Tests:** `device.test.ts` (+7) — valid+trim, every platform, empty/whitespace/non-string token, unknown platform, over-long token, non-object body.

### Mobile (verified: typecheck/lint/38 tests/format green)

- [x] **Dependency:** `expo-notifications ~56.0.17` (SDK-matched via `expo install`).
- [x] **`lib/push.ts`** — thin wrapper `requestPushPermissionAndToken()`: checks/asks permission, fetches the native token on grant, **never throws** (returns `granted:false` on denial/error), surfaces `canAskAgain` for the iOS permanent-denial case.
- [x] **`lib/devicesApi.ts`** — `registerDevice(token, platform)` → POST /me/devices.
- [x] **`screens/PushPermissionScreen.tsx`** — explainer copy (exact AC #1 text), «Дозволити нагадування» (requests + registers, token-save failure is non-fatal), «Поки що ні» (skip). Permanent denial → Settings hint + «Відкрити Налаштування» (`Linking.openSettings`). Either path continues to Main.
- [x] **`ConcernsScreen`** — «Готово» now navigates to `PushPermission` (was reset to Main).
- [x] **`RootNavigator`** — `PushPermission` route added between Concerns and Main.
- [x] **Tests:** `PushPermissionScreen.test.tsx` (+4, factory-mocked so expo-notifications never loads in jest) — granted → register + Main; denied (can-ask-again) → Main, no register; permanent denial → Settings hint, stays; skip → Main, no push call. `ConcernsScreen.test.tsx` updated (→ navigate PushPermission).

## Deferred / honest gaps

- **Real native token requires a dev build + push credentials** — `getDevicePushTokenAsync` needs google-services (FCM) / APNs config and a custom dev client; no emulator/device + no push creds here. The wrapper contract + screen + backend are unit-tested with the native call mocked; on-device verification is deferred (same class as prior device-run deferrals). The `expo-notifications` config plugin / app.json entitlements are an EAS-build concern (E0-S5).
- **Notification Service (S0 dependency)** — sending push (vs registering tokens) is E5; this story only captures the opt-in + token.
- **Live integration test NOT run** — Docker down. Registration is covered at the validation layer; a gated round-trip (register token → row + notifications_enabled asserted; re-register same token → upsert, no dup) should extend `auth.integration.test.ts` once Docker is up.
- **iOS prior-denial deep-link** — handled minimally (hint + `openSettings`); richer pre-permission education is polish.
- **PushPermission → Main** — temporary; E1-S9 (temperament quiz) / E1-S10 (aha welcome) slot after this.

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-12)
### Completion Notes List
- `user_devices.push_token` is UNIQUE + upserted, so reinstall/token-refresh (AC edge) re-points the token to the current user instead of creating duplicates or orphaning the old owner.
- Native push isolated behind `lib/push.ts` — the only module importing expo-notifications — so screens stay testable without a native build (factory-mocked in jest; type-only import in devicesApi is erased at runtime).
- Status `review` — unit-verified; on-device push + live DB integration + cross-model review pending.
### File List
**Created:** backend: db/schema/devices.ts; users/device.ts; __tests__/device.test.ts; drizzle/0007_user_devices.sql (+meta). mobile: lib/push.ts; lib/devicesApi.ts; screens/PushPermissionScreen.tsx; __tests__/PushPermissionScreen.test.tsx
**Modified:** backend: db/schema/users.ts (+notifications_enabled); db/schema/index.ts (+devices); routes/users.ts (+POST /me/devices). mobile: package.json (+expo-notifications); navigation/RootNavigator.tsx (+PushPermission); screens/ConcernsScreen.tsx (→PushPermission); __tests__/ConcernsScreen.test.tsx
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-12 | 1.0 | Push permission: user_devices + notifications_enabled, POST /me/devices (upsert), pre-prompt screen via expo-notifications wrapper. 100 backend + 38 mobile unit tests green; integration gated. Status review. | Claude (Opus 4.8) |
