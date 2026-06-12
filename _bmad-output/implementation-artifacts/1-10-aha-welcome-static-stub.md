# Story 1.10: Aha-екран — перша привітальна розмова (S1 static stub)

Status: review

<!-- v1.0 2026-06-12 | Epic E1 | Sprint S1 | Mobile-only (static stub per DEC-EPIC-002). -->

## Story

As a **mom who just finished onboarding**, I want **to immediately see a welcome
message**, so that **I feel the product's presence in the first 30 seconds**.

## Scope

Per the epic's reconciliation note (closes C8, DEC-EPIC-002): E1-S10 has forward
dependencies on E2 (chat) + E3 (memory) but is scheduled in S1, so it **ships as a
static stub now** and is **upgraded to the dynamic LLM version in S3**. This story
is the S1 static stub — mobile-only, no backend AI call.

## Acceptance Criteria (epics.md §E1-S10, S1 stub)

- **AC #1 — After quiz → chat screen.** ✅ TemperamentResult → WelcomeAha (the first-session chat surface; real tabbed chat is E2).
- **AC #2 — Static (non-personalized) welcome message** (exact AC text). ✅ `WELCOME_MESSAGE_STATIC`.
- **AC #3 — Streaming typing-animation** is E2-S6 (S2); **S1 delivers the message atomically.** ✅ atomic bubble.
- **AC #4 — 3 static quick-reply chips** «Розкажу про сон» / «Як я почуваюсь» / «Просто розглядаю» (hard-wired, not LLM). ✅ with concern tags.
- **AC #5 — Tap → becomes the mom's first message; AI replies when the AI Service is ready (S2/S3).** ⏳ stub: tap enters the app; the first-message handoff lands with E2.
- **AC #6 — No tap in 5 min → push after 24h.** ⏳ deferred (Notification Service / E5).

## What was DONE (mobile-only; verified: typecheck/lint/52 tests/format green)

- [x] **`data/welcomeMessageStatic.ts`** (`welcome_message_static_uk`): the exact static welcome text, an offline-fallback string (future-proof for S3), and 3 hard-wired quick replies (label + concern tag).
- [x] **`screens/WelcomeAhaScreen.tsx`** — chat-style single AI bubble (atomic) + 3 pill quick-reply chips; no backend call. Tapping any chip → reset to Main.
- [x] **`TemperamentResultScreen`** — «Зрозуміло, продовжити» now navigates to `WelcomeAha` (was reset to Main).
- [x] **`RootNavigator`** — `WelcomeAha` route added between TemperamentResult and Main; closes the onboarding flow.
- [x] **Tests:** `WelcomeAhaScreen.test.tsx` (+2) — renders the static message + all 3 chips; chip tap → reset to Main. `TemperamentResultScreen.test.tsx` updated (continue → WelcomeAha).

## Deferred / honest gaps

- **Dynamic LLM welcome (AC #7–#10, S3 upgrade)** — profile/concerns/temperament-personalized message via Gemini, behind `welcome_dynamic_enabled`. LLM-blocked (no keys; E2/E3 not built). The static stub is the intended S1 deliverable, replaced (not extended) in S3.
- **Quick-reply → first chat message (AC #5)** — needs the chat surface + AI Service (E2). Stub enters the app on tap; the chosen opener is carried into the first message once E2 lands.
- **Streaming typing-animation (AC #3)** — E2-S6 (S2). Stub renders atomically.
- **24h re-engagement push (AC #6)** — Notification Service (E5).
- **Device run** — not executed (no emulator).
- **First-session only** — returning users skip WelcomeAha (Splash → Main); the onboarding stack only reaches it once (AC edge "welcome is first-session affair").

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-12)
### Completion Notes List
- This is the planned static stub, not a workaround: the roadmap (epics §S1) explicitly ships E1-S10 as a static welcome in S1 with the dynamic upgrade in S3, so no rework is created — the S3 PR swaps the message source behind a flag.
- Closes the E1 onboarding chain end-to-end: Splash → Welcome → Email → Otp → Consent → MotherProfile → ChildProfile → Concerns → PushPermission → Quiz → Result → WelcomeAha → Main.
- Status `review` — unit-verified; on-device run + cross-model review pending; dynamic upgrade tracked for S3.
### File List
**Created:** mobile: data/welcomeMessageStatic.ts; screens/WelcomeAhaScreen.tsx; __tests__/WelcomeAhaScreen.test.tsx
**Modified:** mobile: navigation/RootNavigator.tsx (+WelcomeAha); screens/TemperamentResultScreen.tsx (→WelcomeAha); __tests__/TemperamentResultScreen.test.tsx
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-12 | 1.0 | Aha welcome S1 static stub: static message + 3 quick-reply chips, closes onboarding flow → Main. 52 mobile unit tests green. Dynamic LLM version deferred to S3. Status review. | Claude (Opus 4.8) |
