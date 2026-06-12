# Story 1.4: Згода з умовами та політикою конфіденційності (consent)

Status: review

<!-- v1.0 2026-06-12 | Epic E1 | Sprint S1 | Backend + mobile both done. -->

## Story

As a **new user**, I want **to review the terms and privacy policy and give
informed consent before using the app**, so that **my consent is captured per
GDPR and Ukrainian law** (high-risk: legal).

## Acceptance Criteria (epics.md §E1-S4)

- **AC #1 — After successful signup → «Згода з умовами» screen.** ✅ OTP success now resets to `Consent` (not `Main`); returning users with a token skip via Splash routing.
- **AC #2 — Content:** title «Перш ніж почати»; **required** checkbox 1 (terms+privacy), **required** checkbox 2 (medical disclaimer), **optional default-off** checkbox 3 (marketing email); primary CTA «Прийняти і продовжити» disabled until both required are checked. ✅
- **AC #3 — Documents open** at `https://tyavatyaka.com/legal/terms` + `/privacy`. ✅ via `Linking.openURL` (system browser) — *in-app WebView deferred, see gaps*.
- **AC #4 — DB record:** `consent_terms`, `consent_medical_disclaimer`, `consent_marketing_emails`, `consent_timestamp`, `consent_version: '1.0'`. ✅ `user_consents` row (`created_at` = timestamp, `CONSENT_VERSION` constant) + captured `ip` / `user_agent`.
- **AC #5 — CTA disabled until required checked; «Не погоджуюсь → Видалити акаунт»** deletes the just-created account. ✅ `POST /me/delete` (FK cascade) → signOut → Welcome.
- **AC #6 — Document version stored** so a future bump re-prompts. ✅ `consent_version` persisted per row (re-prompt logic itself is E1-S13).

## What was DONE

### Backend (verified: typecheck/lint/58 unit tests/build green)

- [x] **Schema** (`db/schema/auth.ts`): `user_consents` (user_id FK cascade, consent_terms, consent_medical_disclaimer, consent_marketing_emails default false, consent_version, ip, user_agent, created_at). Migration `0003_user_consents.sql` (additive).
- [x] **Auth middleware** (`auth/middleware.ts`): `requireAuth` preHandler — Bearer parse → `verifyAccessToken` → 401 `UNAUTHORIZED` on miss, else sets `req.userId`. `declare module 'fastify'` adds `userId?: string`.
- [x] **Const** (`config/constants.ts`): `CONSENT_VERSION = '1.0'` (single source for current version).
- [x] **Routes** (`routes/users.ts`, under `/api/v1/users`): `POST /me/consent` (requireAuth; both required consents must be `true` else 400 `CONSENT_REQUIRED`; inserts row with ip + user-agent), `POST /me/delete` (requireAuth; deletes user → FK cascade clears consents/otps/refresh tokens).
- [x] **Tests:** `authMiddleware.test.ts` (+4) — valid token sets userId; missing/malformed/invalid token → 401 with error contract.

### Mobile (verified: typecheck/lint/21 tests/format green)

- [x] **`components/Checkbox.tsx`** — accessible (`accessibilityRole="checkbox"` + `accessibilityState.checked`), tappable label, 44dp min row.
- [x] **`screens/ConsentScreen.tsx`** — 2 required + 1 optional checkbox, gated CTA, «Відкрити Умови та Політику» link, «Не погоджуюсь → Видалити акаунт» (delete → signOut → Welcome), error copy on failure.
- [x] **`lib/api.ts`** — `apiPostAuthed` (reads access token from Keychain, `Bearer` header) + `postJson` helper.
- [x] **`lib/authApi.ts`** — `recordConsent` / `deleteAccount` (snake-case payload, authed).
- [x] **`OtpScreen`** — success route changed `Main` → `Consent`.
- [x] **`RootNavigator`** — `Consent` route added between Otp and Main.
- [x] **Tests:** `ConsentScreen.test.tsx` (+3) — CTA disabled until both required; accept → `recordConsent` + reset to Main; decline → `deleteAccount` + reset to Welcome.

## Deferred / honest gaps

- **AC #3 in-app WebView** — shipped `Linking.openURL` (system browser) instead of an in-app WebView. Same destination + same legal content; `react-native-webview` + a fallback «Перевір інтернет» retry (edge case) is a small follow-up, not blocking consent capture. Flagged for E1-S14 disclaimer audit pass.
- **Live integration test NOT run** — Docker down. The consent + delete endpoints are unit-covered at the middleware layer; a gated round-trip (request OTP → verify → consent → row asserted → delete → cascade asserted) should extend `auth.integration.test.ts` once Docker is up (mirrors E1-S3).
- **Device run** — not executed (no emulator). Flow is unit-tested with mocked API.
- **Re-acceptance on version bump (AC #6 behavior)** — version is *stored*; the launch-time re-prompt modal is explicitly E1-S13 (closes C12), which depends on this story's capture.
- **`consent_timestamp` field name** — AC names `consent_timestamp`; implemented as the row's `created_at` (same semantic, ISO 8601 UTC via `withTimezone`). No separate column added.

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-12)
### Completion Notes List
- Consent is a hard gate for new sessions: OTP success → Consent → Main; decline hard-deletes the just-created account (no orphaned unconsented users).
- `requireAuth` is the first reusable auth gate; E1-S5/S6 (`PATCH /me`, `POST /children`) build on it.
- Status `review` — unit-verified; live DB integration + cross-model review pending. Legal copy is placeholder-final pending legal-team sign-off (AC dependency).
### File List
**Created:** auth/middleware.ts; config/constants.ts; routes/users.ts; __tests__/authMiddleware.test.ts; drizzle/0003_user_consents.sql (+meta); mobile: components/Checkbox.tsx; screens/ConsentScreen.tsx; __tests__/ConsentScreen.test.tsx
**Modified:** db/schema/auth.ts (+user_consents); app.ts (+userRoutes); mobile: lib/api.ts (+apiPostAuthed); lib/authApi.ts (+recordConsent/deleteAccount); screens/OtpScreen.tsx (→Consent); navigation/RootNavigator.tsx (+Consent route)
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-12 | 1.0 | Consent screen + backend (user_consents, requireAuth, /me/consent + /me/delete). 58 backend + 21 mobile unit tests green; integration gated. Status review. | Claude (Opus 4.8) |
