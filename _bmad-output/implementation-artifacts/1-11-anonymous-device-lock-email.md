# Story 1.11: Анонімний email-link при крадіжці пристрою (remote account lock)

Status: review

<!-- v1.0 2026-06-13 | Epic E1 | Sprint S1 | Backend + mobile both done. high risk (privacy). -->

## Story

As a **mom who lost her phone**, I want **to remotely block access to my account**,
so that **my sensitive conversations don't fall into the wrong hands** (high risk).

## Acceptance Criteria (epics.md §E1-S11)

- **AC #1 — Web form `tyavatyaka.com/account/lock`** (email entry). ⏳ landing-site page (out of repo); the **API it calls is built** (`POST /auth/lock/request`).
- **AC #2 — Email with one-time code + "Заблокувати всі сесії"** button. ✅ code generated + emailed via the dev seam (prod provider deferred); confirm endpoint `POST /auth/lock/confirm`.
- **AC #3 — Confirm → all active JWT + refresh tokens revoked; re-login only with a new OTP.** ✅ the core of this story.
- **AC #4 — Email in simple UA.** ⏳ copy lands with the real email provider (same seam as OTP).
- **AC #5 — Settings button "Завершити всі сесії, крім поточної".** ⏳ deferred — no Settings screen yet (see gaps).
- **AC edge — account doesn't exist → email still "sent" (generic).** ✅ always 202.
- **AC edge — rate-limit 3 lock-requests/email/day.** ✅ per-route limiter.
- **AC edge (E1-S12) — revoked session → Welcome «Сесія завершена з міркувань безпеки».** ✅ implemented here.

## The hard part: revoking stateless JWTs

Access tokens are stateless 30-day JWTs — there's no server record to delete. So a
real "lock my stolen phone" needs a server-side kill-switch. Approach:
`users.tokens_valid_after` is stamped to `now` on lock; `requireAuth` rejects any
token whose `iat` predates it. That invalidates **every** token minted before the
lock (incl. the thief's) on its next request, while a fresh post-lock OTP login
works normally. Cost: one indexed PK read per authed request — acceptable for MVP
(a future optimization is a short access TTL so only refresh needs the check; noted).

## What was DONE

### Backend (verified: typecheck/lint/118 unit tests/build green)

- [x] **Schema:** `lock_codes` table (email, code_hash, expires_at, attempts, consumed_at) + `users.tokens_valid_after`. Migration `0011_account_lock.sql`.
- [x] **JWT:** `verifyAccessToken` now returns `iat` (the kill-switch needs the issue time).
- [x] **`requireAuth`** (middleware): after verifying the JWT, reads `users.tokens_valid_after` and 401s `SESSION_REVOKED` when `iat` predates it.
- [x] **`auth/lock.ts`:** `requestAccountLock` (generate→hash→store→send, prior code invalidated, no enumeration), `confirmAccountLock` (expiry + 3-attempt lockout + single-use; on success **atomically** stamps `tokens_valid_after` + revokes all live refresh tokens).
- [x] **`auth/email.ts`:** `sendLockEmail` dev/prod seam (mirrors OTP).
- [x] **`auth/service.ts`:** `wasRefreshTokenRevoked` so `/refresh` can tell a security revocation apart from an ordinary invalid token.
- [x] **Routes** (`/api/v1/auth`): `POST /lock/request` (rate-limit 3/day/email, always 202), `POST /lock/confirm` (stable codes LOCK_*), and `/refresh` now returns `REFRESH_REVOKED` (vs `REFRESH_INVALID`) for a revoked token.
- [x] **Tests:** `authMiddleware.test.ts` (+1, `SESSION_REVOKED`, DB mocked); `lock.integration.test.ts` (gated `RUN_DB_TESTS=1`) — full request→confirm→all-sessions-revoked (old access token → `SESSION_REVOKED`, refresh → `REFRESH_REVOKED`) + generic 202 for unknown email.

### Mobile (verified: typecheck/lint/71 tests/format green)

- [x] **`lib/session.ts`:** a `REFRESH_REVOKED` on silent refresh → Welcome with `notice: 'revoked'` (vs an ordinary sign-out); propagated through `resolveLaunch`.
- [x] **`SplashScreen`:** carries the notice into the Welcome reset.
- [x] **`WelcomeScreen`:** shows a security banner — «Сесію завершено з міркувань безпеки. Увійди знову, будь ласка.» — only after a revoked session (closes the E1-S12 AC edge).
- [x] **Tests:** `session.test.ts` (+2: REFRESH_REVOKED → notice; launch propagation), `WelcomeScreen.test.tsx` (+1: banner shown only with the notice).

## Deferred / honest gaps

- **Web lock form + real email provider (AC #1, #4)** — landing-site page + SendGrid/SES are operator/infra (architecture §13.1). The API + dev email seam are complete; the page just POSTs to `/auth/lock/request` and `/auth/lock/confirm`.
- **Settings "end other sessions except current" (AC #5)** — no Settings screen exists yet (E-later). The backend pattern is in place; a scoped variant (revoke-others keeping the current token) is a small follow-up once Settings lands.
- **Per-request DB read in `requireAuth`** — correct + simple for MVP; flagged for a future short-access-TTL optimization.
- **Live integration NOT run** — Docker down; the flow is covered by a gated integration test + the unit-level middleware test. Verify with `docker compose up -d postgres && pnpm --filter backend db:migrate && pnpm --filter backend test:integration` (extend the script to include `lock.integration`).
- **Open-app revocation** — the launch/refresh path shows the security banner; an in-session 401 `SESSION_REVOKED` currently surfaces as a generic per-screen error (a global 401→sign-out interceptor is a nice-to-have, noted).
- **Device run** — not executed (no emulator).

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-13)
### Completion Notes List
- Deliberately built AFTER the cross-model review so the kill-switch extends already-hardened auth (`requireAuth`, consent) rather than unreviewed code.
- `confirmAccountLock` is atomic (transaction): the `tokens_valid_after` stamp and the refresh-token revocation must both land, else a partial lock leaves a usable session.
- No enumeration anywhere: lock request is always 202; confirm returns generic codes; a non-existent account still "succeeds".
- Status `review` — unit-verified; live DB integration + on-device run + cross-model review of the revocation path pending (this is high-risk security code — a different-model review is recommended).
### File List
**Created:** backend: auth/lock.ts; __tests__/lock.integration.test.ts; drizzle/0011_account_lock.sql (+meta)
**Modified:** backend: db/schema/{auth,users}.ts (+lock_codes, +tokens_valid_after); auth/{jwt,middleware,email,service}.ts; routes/auth.ts (+lock routes, REFRESH_REVOKED); __tests__/authMiddleware.test.ts. mobile: lib/session.ts (+notice/REFRESH_REVOKED); screens/{SplashScreen,WelcomeScreen}.tsx; navigation/RootNavigator.tsx (Welcome param); __tests__/{session,WelcomeScreen}.test.tsx
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-13 | 1.0 | Remote account lock: lock_codes + tokens_valid_after kill-switch, /auth/lock/request+confirm, requireAuth revocation check, revoked-session UX. 118 backend + 71 mobile unit tests green; integration gated. Status review. | Claude (Opus 4.8) |
