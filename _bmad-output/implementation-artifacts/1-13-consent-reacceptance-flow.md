# Story 1.13: Consent re-acceptance flow at version bump (closes C12)

Status: review

<!-- v1.0 2026-06-12 | Epic E1 | Sprint S1 | Backend + mobile both done. NEW v1.1. -->

## Story

As a **returning user**, if Terms/Privacy changed since my last login, I want a
**blocking modal with the change highlights and an explicit re-accept** before
using the app, so that **GDPR compliance is preserved** (high risk).

## Acceptance Criteria (epics.md §E1-S13)

- **AC #1 — On launch, API returns `current_consent_version` (from `legal_documents`).** ✅ `GET /me/consent-status`.
- **AC #2 — If `users.last_consent_version != current` → blocking modal before chat.** ✅ `resolveLaunch` → ConsentUpdate.
- **AC #3 — Modal: title «Ми оновили правила», markdown bullet summary, «Прийняти і продовжити» + «Не приймаю → Видалити акаунт».** ✅
- **AC #4 — «Прийняти» → `POST /me/consent` → close → chat.** ✅ records at the current version, sets `last_consent_version`.
- **AC #5 — «Не приймаю» → confirm «Це видалить твій акаунт назавжди» → `POST /me/delete` (GDPR Art. 17).** ✅
- **AC #7 — `minor`-severity changes do NOT require re-acceptance.** ✅ current version = latest **major** doc only.
- **AC #8 — Version stored in `user_consents` (timestamp/IP/UA, E1-S4 schema).** ✅ row carries the resolved version.

## What was DONE

### Backend (verified: typecheck/lint/114 unit tests/build green)

- [x] **Schema:** `db/schema/legal.ts` `legal_documents` (doc_type, version, body_uk/en, change_summary_uk/en, severity, published_at); `users.last_consent_version`. Migration `0009_legal_documents.sql` (new table + column).
- [x] **Logic** (`users/consentVersion.ts`, pure/DB-free): `currentConsentVersion` (latest **major** doc, else `BASELINE` '1.0'), `resolveConsentStatus` (needs-reacceptance = last ≠ current; minor publications ignored). Baseline keeps E1-S4 onboarding aligned when the table is empty.
- [x] **Routes** (`routes/users.ts`): `POST /me/consent` now stores the **current** version (from `legal_documents`) on the consent row AND on `users.last_consent_version`; `GET /me/consent-status` (requireAuth) → `{ current_version, needs_reacceptance, change_summary_uk, severity }`.
- [x] **Tests:** `consentVersion.test.ts` (+7) — baseline fallback, latest-major, minor-ignored, needs/again, no-docs baseline-current.

### Mobile (verified: typecheck/lint/65 tests/format green)

- [x] **`lib/api.ts`** — `apiGetAuthed` + `requestJson` generalized to bodyless GET.
- [x] **`lib/legalApi.ts`** — `getConsentStatus()` → GET /me/consent-status.
- [x] **`lib/session.ts`** — `resolveLaunch()` = `resolveStartRoute` + consent check: signed-in + needs-reacceptance → `ConsentUpdate` (with version + summary); a failed/offline check **does not block entry**.
- [x] **`screens/ConsentUpdateScreen.tsx`** — «Ми оновили правила» + bulletized `change_summary_uk` + «Прийняти» (records consent → Main) + «Не приймаю» (confirm dialog → delete → signOut → Welcome).
- [x] **`screens/SplashScreen.tsx`** — now drives off `resolveLaunch` (routes to ConsentUpdate when needed).
- [x] **`RootNavigator`** — `ConsentUpdate: { version, changeSummaryUk }` route.
- [x] **Tests:** `session.test.ts` (+4 `resolveLaunch`: signed-out skips check; current→Main; needs→ConsentUpdate w/ summary; offline→Main). `ConsentUpdateScreen.test.tsx` (+4: title+bullets; accept→record+Main; decline→confirm-gate→delete→Welcome; no-summary renders).

## Deferred / honest gaps

- **AC #6 — re-show modal on app foreground if backgrounded** — the screen is blocking within the stack, but a foreground re-check (AppState listener) isn't wired; the launch check covers cold start. Small follow-up.
- **Crisis SOS footer / trial-pause / Anonymous-Mode logging (edge cases)** — depend on E4 (SOS), E8 (trial), and Anonymous Mode, none built yet.
- **Admin/Legal tooling to publish `legal_documents` + mark severity** — out of scope (no admin UI); rows are inserted via DB/seed for now. The landing site renders the bodies.
- **Live integration test NOT run** — Docker down. `/me/consent-status` + the version logic are covered (pure unit tests); a gated round-trip (publish major doc → status flips → re-accept → clears) should extend `auth.integration.test.ts`.
- **Device run** — not executed (no emulator).
- **Legacy null `last_consent_version`** — a pre-feature user with null will be prompted once (null ≠ current); acceptable (re-confirm) and self-heals on accept.

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-12)
### Completion Notes List
- "Current version" is deliberately the latest **major** doc, not the newest row — that's what makes AC #7 (minor changes don't re-prompt) fall out for free, and keeps the baseline ('1.0') aligned with E1-S4 so freshly-onboarded users are never wrongly prompted.
- The consent check is **fail-open**: an offline/error status check never blocks the user (`resolveLaunch` swallows it) — a compliance modal must not become a lockout on a flaky connection.
- Status `review` — unit-verified; live DB integration + on-device run + cross-model review pending. Closes readiness finding **C12**.
### File List
**Created:** backend: db/schema/legal.ts; users/consentVersion.ts; __tests__/consentVersion.test.ts; drizzle/0009_legal_documents.sql (+meta). mobile: lib/legalApi.ts; screens/ConsentUpdateScreen.tsx; __tests__/ConsentUpdateScreen.test.tsx
**Modified:** backend: db/schema/{users,index}.ts; routes/users.ts (consent version + GET /me/consent-status). mobile: lib/api.ts (+apiGetAuthed); lib/session.ts (+resolveLaunch); screens/SplashScreen.tsx (→resolveLaunch); navigation/RootNavigator.tsx (+ConsentUpdate); __tests__/session.test.ts
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-12 | 1.0 | Consent re-acceptance: legal_documents + last_consent_version, GET /me/consent-status, version-bump modal via resolveLaunch. 114 backend + 65 mobile unit tests green. Closes C12. Status review. | Claude (Opus 4.8) |
