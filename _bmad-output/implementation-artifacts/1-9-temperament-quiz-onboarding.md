# Story 1.9: Temperament quiz (onboarding) — delivers E9-S1/S2/S3 core

Status: review

<!-- v1.0 2026-06-12 | Epic E1 (links E9) | Sprint S1 | Backend + mobile both done. -->

## Story

As a **mom**, I want **a quick quiz about my child's temperament**, so that **the
AI gives advice matching my child's individuality** (E1-S9; full impl is E9).

## Scope

E1-S9 is the onboarding entry for the temperament quiz. Rather than ship a dead
stub, this delivers a **functional quiz** = the core of **E9-S1** (8 questions +
scoring rubric), **E9-S2** (8-screen flow), and **E9-S3** (result cards + storage).
Deferred to the E9 sprint: AI-prompt integration (**E9-S4**, LLM-blocked), retake
from Profile (**E9-S5**, P1), illustrations, and scientific-advisor rubric review.

## Acceptance Criteria (epics.md §E1-S9 + E9-S1/S2/S3)

- **E1-S9 #1 — 8 questions, single-select, illustrated.** ✅ 8 questions, chip answers (illustrations deferred).
- **E1-S9 #2 — NYLS-based, simplified for UA.** ✅ `temperament_quiz_v1` (`data/temperamentQuiz.ts`).
- **E1-S9 #3 — Result = 3–5 tags** from the 6-tag set. ✅ `scoreTemperament` (freq-ranked, ≤5).
- **E1-S9 #4 — Tags stored in `child.temperament_tags`.** ✅ PATCH /children/:id.
- **E9-S2 #2/#4/#5 — progress «X з 8», «Не знаю» = skip, «Назад».** ✅
- **E9-S2 edge — ≥3 «Не знаю» → ≤2 tags (incomplete).** ✅ `scoreTemperament` cap.
- **E9-S3 #1/#2 — result cards (tag name + UA description) + «Зрозуміло, продовжити»; tags saved.** ✅

## What was DONE

### Backend (verified: typecheck/lint/107 unit tests/build green)

- [x] **Schema** (`db/schema/children.ts`): `temperament_tags` text[] column. Migration `0008_temperament_tags.sql` (additive).
- [x] **Validation** (`users/temperament.ts`, pure/DB-free): `TEMPERAMENT_TAGS` enum (6), `validateTemperamentTags` — array of known tags, de-dups, length 0–6 (0 allowed: fully-skipped quiz).
- [x] **Route** (`routes/children.ts`): `PATCH /:id` **refactored to a partial update** — accepts `initial_concerns` and/or `temperament_tags`, validates each present field, requires ≥1, stays ownership-scoped (id AND user_id) → 404. Returns both fields.
- [x] **Tests:** `temperament.test.ts` (+7) — typical 3-tag, empty, all-6, de-dup, unknown tag, non-array, missing/non-object. (Existing `concerns.test.ts` still green — partial route is back-compatible.)

### Mobile (verified: typecheck/lint/50 tests/format green)

- [x] **`data/temperamentQuiz.ts`** (`temperament_quiz_v1`) — 8 questions, each 3 tag-mapped options + «Не знаю» skip; coverage spreads across all 6 tags.
- [x] **`data/temperamentDescriptions.ts`** — UA name + warm, strengths-first description per tag.
- [x] **`lib/temperament.ts`** — `TEMPERAMENT_TAGS`, `scoreTemperament` (freq rank, canonical tie-break, ≤5, ≤2 when ≥3 skips), `updateTemperament`.
- [x] **`screens/TemperamentQuizScreen.tsx`** — one question/screen, progress bar + «X з 8», chip answers (auto-advance), «Назад», final answer → score → save → result; error copy.
- [x] **`screens/TemperamentResultScreen.tsx`** — hero + 3–5 tag cards (or incomplete message), «Зрозуміло, продовжити» → Main.
- [x] **Nav threading** — `childId` now flows Concerns → `PushPermission(childId)` → `TemperamentQuiz(childId)` → `TemperamentResult(childId, tags)` → Main; routes added.
- [x] **Tests:** `temperament.test.ts` (+5 scoring), `TemperamentQuizScreen.test.tsx` (+4: progress/advance, «Назад», final save+navigate, save-error stays), `TemperamentResultScreen.test.tsx` (+3: cards, empty message, continue). `PushPermissionScreen` + `ConcernsScreen` tests updated for the new childId routing.

## Deferred / honest gaps

- **E9-S4 (tags → AI system prompt)** — LLM-blocked (no keys; E2 not built). Tags are stored + ready.
- **E9-S5 (retake from Profile)** — P1; not built (no Profile/Settings yet).
- **Illustrations + smooth transitions (E9-S2 #3/#6)** — chips only; visual polish deferred.
- **Name personalization** — quiz copy uses neutral «малюк» and the result hero says «Знайомство з малюком» (E9-S3 wants the child's name). The name isn't threaded to these screens (only childId is); a small follow-up can fetch/pass it.
- **Rubric validation** — `temperament_quiz_v1` scoring is a v1 first-pass; the epic flags review with a scientific advisor (Світлана Ройз) before launch. The tally is simple (1 tag/option, frequency rank), not a weighted matrix (E9-S1 tech note) — adequate for onboarding, to be refined in E9.
- **Live integration + device run** — Docker down / no emulator. PATCH covered at validation layer; quiz scoring covered by pure unit tests.

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-12)
### Completion Notes List
- Chose a functional quiz over a dead stub: it makes onboarding end-to-end usable now and front-loads E9-S1/S2/S3 so the E9 sprint becomes refinement (weighted rubric, illustrations, retake, prompt-wiring) rather than greenfield.
- PATCH /children/:id is now a general partial updater (concerns + temperament), so future child fields slot in without new endpoints; ownership scoping preserved.
- Status `review` — unit-verified; live DB integration, on-device run, cross-model review, and rubric sign-off pending.
### File List
**Created:** backend: users/temperament.ts; __tests__/temperament.test.ts; drizzle/0008_temperament_tags.sql (+meta). mobile: data/temperamentQuiz.ts; data/temperamentDescriptions.ts; lib/temperament.ts; screens/TemperamentQuizScreen.tsx; screens/TemperamentResultScreen.tsx; __tests__/{temperament,TemperamentQuizScreen,TemperamentResultScreen}.test.tsx
**Modified:** backend: db/schema/children.ts (+temperament_tags); routes/children.ts (PATCH → partial). mobile: navigation/RootNavigator.tsx (+quiz/result routes, childId params); screens/ConcernsScreen.tsx (→PushPermission{childId}); screens/PushPermissionScreen.tsx (childId → TemperamentQuiz); __tests__/{ConcernsScreen,PushPermissionScreen}.test.tsx
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-12 | 1.0 | Functional temperament quiz (delivers E9-S1/S2/S3 core): temperament_tags + partial PATCH, quiz + result screens, scoring. 107 backend + 50 mobile unit tests green; integration gated. Status review. | Claude (Opus 4.8) |
