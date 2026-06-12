# Story 1.7: Вибір основних занепокоєнь (multi-select) (initial concerns)

Status: review

<!-- v1.0 2026-06-12 | Epic E1 | Sprint S1 | Backend + mobile both done. -->

## Story

As a **mom**, I want **to pick what worries me most right now**, so that **the AI
focuses on relevant topics from the start** (low risk).

## Acceptance Criteria (epics.md §E1-S7)

- **AC #1 — «Що тебе зараз найбільше турбує? (можна обрати декілька)» screen.** ✅
- **AC #2 — Multi-select chips** (9 options: sleep / emotions / behavior / feeding / development / partner / family / war_safety / just_talk). ✅ all 9 with UA labels.
- **AC #3 — Min 1, max 9.** ✅ enforced client (CTA gate) + server (`validateConcerns`).
- **AC #4 — «Готово» active at ≥1 selection.** ✅
- **AC #5 — `PATCH /api/v1/children/{id}`** with `initial_concerns: string[]`. ✅ ownership-scoped.
- **AC #6 — Added to Family Memory as base context (E3).** ⏳ stored on the child now; E3 reads it as seed context (E3 not yet built).

## What was DONE

### Backend (verified: typecheck/lint/93 unit tests/build green)

- [x] **Schema** (`db/schema/children.ts`): `initial_concerns` text[] column. Migration `0006_initial_concerns.sql` (additive, nullable array — set in a separate PATCH after creation).
- [x] **Validation** (`users/concerns.ts`, pure/DB-free): `CONCERNS` enum (single source), `validateConcerns` — array required, every element a known tag, de-dupes preserving order, 1–9 after de-dup.
- [x] **Route** (`routes/children.ts`): `PATCH /:id` (requireAuth) → validate → 400 `VALIDATION_ERROR`, else update `initial_concerns`. **Ownership-scoped** (`id` AND `user_id`) so a user can only edit their own child → 404 `NOT_FOUND` otherwise (no cross-tenant leak). Typed route generic `<{ Params: { id: string } }>`.
- [x] **Tests:** `concerns.test.ts` (+8) — single/all-9, de-dup, empty rejected, unknown tag rejected, non-array/missing/non-object rejected, both special-handling tags (war_safety, emotions) valid.

### Mobile (verified: typecheck/lint/34 tests/format green)

- [x] **`lib/childrenApi.ts`** — `CONCERN_OPTIONS` (value+UA label), `Concern` type, `updateConcerns(childId, concerns)` (PATCH).
- [x] **`screens/ConcernsScreen.tsx`** — 9 toggle chips (checkmark + primary fill when on, `accessibilityRole="checkbox"`), «Готово» gated at ≥1, payload emitted in canonical option order, error copy, scrollable. On save → PATCH → reset to Main.
- [x] **`ChildProfileScreen`** — on create now navigates to `Concerns` with the new child's id (was reset to Main).
- [x] **`RootNavigator`** — `Concerns: { childId }` route added between ChildProfile and Main.
- [x] **Tests:** `ConcernsScreen.test.tsx` (+4) — «Готово» gated; saves in canonical order → Main; toggle-off; API failure shows error + stays. `ChildProfileScreen.test.tsx` updated (→ navigate Concerns with childId).

## Deferred / honest gaps

- **AC #6 Family Memory seed (E3)** — concerns are persisted on the child; wiring them as AI base context is part of E3 (Persistent Family Memory), which isn't built yet. No work lost — the data is captured.
- **Edge-case routing (war_safety → Air-Alarm E7; emotions → Day-3 EPDS E6)** — both are downstream-epic behaviors; the tags are stored and validated (and unit-tested as valid) so those features can key off them later.
- **Live integration test NOT run** — Docker down. The PATCH is covered at the validation layer; a gated round-trip (create child → PATCH concerns → row asserted; cross-user PATCH → 404) should extend `auth.integration.test.ts` once Docker is up.
- **Device run** — not executed (no emulator).
- **Concerns → Main** — temporary; E1-S8 (push permission) slots between, at which point «Готово» routes to the push prompt.

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-12)
### Completion Notes List
- The PATCH is **ownership-scoped in the WHERE clause** (`id` AND `user_id`), not just by id — a user cannot mutate another user's child, and a miss returns 404 rather than leaking existence. First multi-tenant-sensitive route; the pattern to reuse for all `/children/:id` ops.
- Server de-dups concerns; client emits canonical order — payload is stable regardless of tap order.
- Status `review` — unit-verified; live DB integration + cross-model review pending.
### File List
**Created:** backend: users/concerns.ts; __tests__/concerns.test.ts; drizzle/0006_initial_concerns.sql (+meta). mobile: screens/ConcernsScreen.tsx; __tests__/ConcernsScreen.test.tsx
**Modified:** backend: db/schema/children.ts (+initial_concerns); routes/children.ts (+PATCH /:id). mobile: lib/childrenApi.ts (+CONCERN_OPTIONS/updateConcerns); navigation/RootNavigator.tsx (+Concerns); screens/ChildProfileScreen.tsx (→Concerns); __tests__/ChildProfileScreen.test.tsx
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-12 | 1.0 | Initial concerns multi-select: PATCH /children/:id (ownership-scoped) + validation, 9-chip screen. 93 backend + 34 mobile unit tests green; integration gated. Status review. | Claude (Opus 4.8) |
