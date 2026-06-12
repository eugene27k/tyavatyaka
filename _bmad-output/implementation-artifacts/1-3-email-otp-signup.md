# Story 1.3: Email + OTP signup (backend + mobile)

Status: review

<!-- v1.1 2026-06-12 | Epic E1 | Sprint S1 | Backend + mobile both done. -->

## Scope note

E1-S3 spans backend + mobile, built + committed in two halves for
reviewability. **Backend** (auth API) = commit `a5e48fe`. **Mobile** (email +
OTP screens, token storage, auth store) = this update.

## Mobile half — DONE (2026-06-12, verified: typecheck/lint/18 tests/format green)

- [x] **`lib/api.ts`** — typed `apiPost` with `ApiRequestError` carrying the backend's stable `code`; base URL from Expo `extra.apiBaseUrl` (dev fallback localhost).
- [x] **`lib/authApi.ts`** — `requestOtp`, `verifyOtp` (snake→camel), client `isValidEmail` (mirrors server regex, AC #2).
- [x] **`lib/secureStorage.ts`** — extended to access + refresh tokens (`setTokens`/`getRefreshToken`/`clearToken`) in Keychain/EncryptedSharedPreferences (AC #11).
- [x] **`stores/useAuthStore.ts`** — `signIn(tokens)` persists + flips state; `signOut` clears; `userId` tracked.
- [x] **`screens/EmailScreen.tsx`** (AC #1/#2/#3) — email field, client validation, «Надіслати код», error states, → Otp(email).
- [x] **`screens/OtpScreen.tsx`** (AC #5/#6/#7/#8/#9) — 6-digit field, auto-verify on 6th digit, backend-code→UA-copy mapping (invalid/expired/locked), «Надіслати повторно» 60s cooldown, success → signIn → reset to Main.
- [x] **`RootNavigator`** — Welcome → Email → Otp(email) → Main; old `OTPScreen` placeholder removed.
- [x] **Tests** (+5, 18 total): authApi email validation, EmailScreen (validation gate, requestOtp→navigate, error path).

### Mobile deferred / notes
- **AC #5 "6 separate boxes"** → shipped a single 6-digit field (same UX, accessible). Per-box visual polish flagged, not blocking.
- **Offline edge case (AC)** — error copy shown on request/verify failure; cached-email retry implicit (email is the route param). Full offline UX is a later polish.
- **Device run** — not executed (no emulator), same deferral as E0-S1/E1-S1. The flow is unit-tested with mocked API; end-to-end against the live backend needs Docker + a device/emulator.
- **AC #4 "email українською"** copy lands with the real email provider (backend dev seam logs the code today).

## Backend half — DONE (commit a5e48fe, see below)

E1-S3 spans backend + mobile. **The BACKEND auth API**
(the security-critical, account-independent half).

## Story

As a **new user**, I want **passwordless signup via email + a 6-digit code**, so
that **I start quickly without creating/remembering a password**.

## Acceptance Criteria (epics.md §E1-S3 — backend-relevant)

- **AC #3 — `POST /api/v1/auth/otp/request`** accepts an email, issues a 6-digit code.
- **AC #4 — Code valid 10 minutes.** ✅ `OTP_TTL_MS`.
- **AC #6 — `POST /api/v1/auth/otp/verify`** (email + code) → tokens on success.
- **AC #7 — Wrong code** → failure with retry possible. ✅ `OTP_INVALID` 401.
- **AC #8 — 3 failed attempts → lockout.** ✅ `OTP_LOCKED` 429 (15-min implicit via code TTL + attempt cap; full 15-min timed lockout window is a refinement noted below).
- **AC #10 — Success → JWT (30d) + refresh (90d).** ✅
- **AC #2 — email regex** validated server-side (mirrors client). ✅
- **Privacy edge case — already-registered email** behaves identically (always 202). ✅
- **Tech notes — rate-limit 3 OTP/email/hour** ✅ (per-route); **10/IP/hour** — see deferred.

## What was DONE (verified: typecheck/lint/build/54 unit tests green)

- [x] **Schema** (`db/schema/auth.ts` + `users.email`): `otp_codes` (email, code_hash, expires_at, attempts, consumed_at), `refresh_tokens` (user_id, token_hash unique, expires_at, revoked_at). Migration `0002_auth_otp.sql` generated (additive: 2 tables + email col + unique + FK).
- [x] **Crypto** (`auth/crypto.ts`): 6-digit OTP via `randomInt`; opaque 32-byte refresh token; **codes + tokens stored only as SHA-256** (never plaintext); constant-time `verifyHash` (`timingSafeEqual`); email normalize + regex.
- [x] **JWT** (`auth/jwt.ts`): `jsonwebtoken`, 30d access / 90d refresh constants, issuer `tyavatyaka`, verify returns null on any failure.
- [x] **Service** (`auth/service.ts`): `requestOtp` (invalidate prior live code → insert → send), `verifyOtp` (expiry + 3-attempt lockout + single-use consume + find-or-create user + issue tokens), `refreshSession` (validate → **rotate** → revoke old).
- [x] **Email seam** (`auth/email.ts`): dev logs the code; **prod throws if no provider** (fail-loud, not silent-drop). Single function to swap for SendGrid/SES (EU).
- [x] **Routes** (`routes/auth.ts`): `/otp/request` (always 202, no enumeration; per-email 3/hour rate-limit), `/otp/verify` (stable codes: OTP_INVALID/EXPIRED/LOCKED/NOT_FOUND), `/refresh`. Registered under `/api/v1/auth`.
- [x] **Env** (`config/env.ts`): `JWT_SECRET` — dev default, **required in prod** (fail-fast). `.env.example` documented.
- [x] **Tests:** 13 new (crypto x6, jwt x5, env x2) all pass; **gated integration** `auth.integration.test.ts` (RUN_DB_TESTS=1) covers request→verify→tokens, 3×wrong→lock, replay-rejection, refresh-rotation+old-token-revoked, no-enumeration, bad-email-400.

## Deferred / honest gaps

- **Live integration test NOT run** — Docker daemon down. Written + gated; verify: `docker compose up -d postgres && pnpm --filter backend db:migrate && pnpm --filter backend test:integration`. (Mirrors E0-S3/E0-S6.)
- **Real email (SendGrid/SES, EU)** — operator/account concern; dev seam in place, one-function swap. (AC #4 "email українською" copy lands with the provider.)
- **10/IP/hour OTP cap (tech-note)** — only the per-email 3/hour is wired; IP cap can layer on the same `@fastify/rate-limit` (global 100/min already covers gross IP abuse).
- **15-minute *timed* lockout (AC #8 exact)** — current lockout is attempt-cap (3) bound to the 10-min code TTL; a requested new code resets. A precise "blocked for 15 min" window is a small refinement (add `locked_until`), noted for the mobile-side polish.
- **Mobile screens (email entry, 6-digit OTP, secure storage of tokens, resend-60s, AC #5/#9/#11/#12)** — the FRONTEND half, next story.

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-10)
### Completion Notes List
- Security posture: no plaintext secrets at rest (SHA-256), constant-time compare, token rotation on refresh, generic error codes (no oracle), no account enumeration (always 202). JWT_SECRET fail-fast in prod.
- Status `review` — unit-verified; live DB integration + cross-model security review pending. Recommend a different-model review of the auth flow specifically (this is the highest-risk code in E1).
### File List
**Created:** db/schema/auth.ts; auth/{crypto,jwt,email,service}.ts; routes/auth.ts; __tests__/{authCrypto,authJwt,auth.integration}.test.ts; drizzle/0002_auth_otp.sql (+meta)
**Modified:** db/schema/{users,index}.ts; config/env.ts (+JWT_SECRET); app.ts (+authRoutes); package.json (+jsonwebtoken); .env.example; .prettierignore (drizzle/)
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-10 | 1.0 | Backend auth API (OTP + JWT + refresh). 54 unit tests green; integration gated. Status review. | Claude (Opus 4.8) |
