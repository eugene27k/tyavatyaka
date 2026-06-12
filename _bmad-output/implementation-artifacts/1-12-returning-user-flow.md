# Story 1.12: Повторне відкриття додатка (returning user)

Status: review

<!-- v1.0 2026-06-12 | Epic E1 | Sprint S1 | Mobile-only (reuses E1-S3 /auth/refresh). -->

## Story

As a **signed-in user**, I want **to land straight on the main screen**, so that
**I don't repeat onboarding** (low risk).

## Acceptance Criteria (epics.md §E1-S12)

- **AC #1 — On launch, check `auth_token` in secure storage.** ✅ `resolveStartRoute` reads it first.
- **AC #2 — Valid JWT → skip Welcome/onboarding → main screen.** ✅ silent refresh succeeds → Main.
- **AC #3 — Expired access + valid refresh → silent refresh → main.** ✅ `refreshSession` rotates the pair, persists, → Main.
- **AC #4 — Both expired → Welcome with «Увійти».** ✅ refresh rejected (`REFRESH_INVALID`) → clear tokens → Welcome.
- **AC #5 — Partial onboarding → resume at the incomplete step.** ⏳ deferred — see gaps (no onboarding-state endpoint yet).
- **AC edge — Token revoked (E1-S11 lock) → Welcome «Сесія завершена з міркувань безпеки».** ⏳ routes to Welcome today; the reason banner ships with E1-S11.

## What was DONE (mobile-only; verified: typecheck/lint/57 tests/format green)

- [x] **`lib/authApi.ts`** — `refreshSession(refreshToken)` → `POST /api/v1/auth/refresh` → rotated `AuthTokens`; throws `ApiRequestError` (401 `REFRESH_INVALID`) on expired/revoked so callers can tell "signed out" from "offline".
- [x] **`lib/session.ts`** — `resolveStartRoute()` (pure of UI, unit-testable):
  - no access token → `Welcome`
  - tokens present + refresh OK → persist rotated pair → `Main` (+ userId)
  - refresh rejected (`ApiRequestError`) → `clearToken` → `Welcome`
  - **network/transient error → optimistic `Main`** (the still-valid access token works offline; a later API 401 signs out then)
  - access-but-no-refresh → `Main` (presence fallback)
- [x] **`stores/useAuthStore.ts`** — `setAuthenticated(value, userId?)` now optionally hydrates `userId` for returning users.
- [x] **`screens/SplashScreen.tsx`** — replaced presence-only routing with `resolveStartRoute` (still ≤1.5s splash, AC tech-note ≤2s); sets auth + userId then resets to the resolved route.
- [x] **Tests:** `session.test.ts` (+5) — fresh install → Welcome (no refresh call); valid session → Main + rotated tokens persisted; rejected refresh → clear + Welcome; network error → optimistic Main (no clear); access-only → Main.

## Deferred / honest gaps

- **AC #5 partial-onboarding resume** — requires knowing how far onboarding got (e.g. "has a child profile?"), which needs a `GET /me` / `GET /children` endpoint and persisted onboarding state. Not built; returning users currently land on Main (a placeholder until E2). Small follow-up once a read endpoint exists.
- **AC edge revoked-session banner** — Splash routes a revoked session to Welcome, but the «Сесія завершена з міркувань безпеки» message needs Welcome to accept a reason param; bundled with E1-S11 (the lock flow that causes revocation).
- **Refresh-on-every-launch** — `resolveStartRoute` always rotates on cold start. Correct + simple, but it's a network round-trip per launch; if that becomes a concern, decode the access-token `exp` client-side and skip refresh while it's still valid (needs a JWT-decode util). Noted, not blocking.
- **Live integration + device run** — Docker down / no emulator. Logic is covered by pure unit tests with mocked storage + API.

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-12)
### Completion Notes List
- The offline branch is the subtle part: a transient/network failure must NOT sign the user out (that would lock out anyone opening the app on a bad connection). Only an explicit `ApiRequestError` (server said the refresh token is invalid) clears tokens; everything else keeps the user in optimistically.
- Routing logic lives in `lib/session.ts`, not the screen, so it's testable without faking the 1.5s splash timer.
- Status `review` — unit-verified; live DB integration + on-device run + cross-model review pending.
### File List
**Created:** mobile: lib/session.ts; __tests__/session.test.ts
**Modified:** mobile: lib/authApi.ts (+refreshSession); stores/useAuthStore.ts (setAuthenticated +userId); screens/SplashScreen.tsx (→resolveStartRoute)
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-12 | 1.0 | Returning-user flow: silent refresh on launch (offline-tolerant), Splash routes via resolveStartRoute. 57 mobile unit tests green. Partial-onboarding resume + revoked banner deferred. Status review. | Claude (Opus 4.8) |
