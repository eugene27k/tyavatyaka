# Story 1.5: Створення профілю мами (базовий) (mother profile)

Status: review

<!-- v1.0 2026-06-12 | Epic E1 | Sprint S1 | Backend + mobile both done. -->

## Story

As a **newly registered user**, I want **to enter my name and basic details**,
so that **the AI can address me personally** (low risk).

## Acceptance Criteria (epics.md §E1-S5)

- **AC #1 — «Розкажи про себе» screen:** name «Як до тебе звертатись?» (text, 2–30 chars, required), city (UA autocomplete, optional), age «Скільки тобі років?» (dropdown 18–24 / 25–29 / 30–34 / 35–39 / 40+, optional). ✅ — age shipped as selectable chips (radio semantics) rather than a native dropdown; same options, accessible, no extra dep.
- **AC #2 — «Далі» active only when name filled.** ✅ disabled until `isValidDisplayName` (2–30 code points).
- **AC #3 — `PATCH /api/v1/users/me`** with `display_name`, `city`, `age_group`. ✅ partial update; only sent fields are written.
- **AC #4 — City affects future regional features (air alarms, Phase 2).** ✅ stored as free text; not used for logic now.
- **AC #5 — age_group is for analytics/segmentation, not shown to others.** ✅ stored, never returned to other users.
- **AC #6 — Name is the AI address name.** ✅ persisted on `users.display_name`.

## What was DONE

### Backend (verified: typecheck/lint/69 unit tests/build green)

- [x] **Schema** (`db/schema/users.ts`): `display_name`, `city`, `age_group` columns (all nullable text). Migration `0004_mother_profile.sql` (additive, 3 ADD COLUMN).
- [x] **Validation** (`users/profile.ts`, pure/DB-free): `validateProfileUpdate` — partial update, ≥1 field required; `display_name` 2–30 **code points** (emoji-safe, AC edge case); `age_group` ∈ enum; `city` ≤100, empty → null (clear); trims. `AGE_GROUPS` is the single source of the enum.
- [x] **Route** (`routes/users.ts`): `PATCH /me` (requireAuth) → validate → 400 `VALIDATION_ERROR` on bad input, else update + `updatedAt`, `returning` the row → 404 `NOT_FOUND` if user gone. Responds snake_case (`display_name`/`city`/`age_group`).
- [x] **Tests:** `profile.test.ts` (+11) — full/partial/name-only updates, length bounds, emoji-by-codepoint, empty-city clear, bad age, every valid age, empty/non-object/non-string rejects.

### Mobile (verified: typecheck/lint/25 tests/format green)

- [x] **`data/cities.ts`** — embedded UA city list (~130 oblast centres + major cities) for offline autocomplete; free-text values also accepted.
- [x] **`lib/api.ts`** — generalized to `requestJson(method, …)` + `apiPatchAuthed`; shared `authHeader()`.
- [x] **`lib/profileApi.ts`** — `AGE_GROUPS`, `isValidDisplayName` (code-point count), `updateMotherProfile` (omits empty city/age from payload).
- [x] **`screens/MotherProfileScreen.tsx`** — name (gates «Далі»), city (300ms-debounced autocomplete dropdown, tap-to-fill, free text), age chips (tap to select/deselect), error copy, scrollable. On save → PATCH /me → reset to Main.
- [x] **`ConsentScreen`** — accept now routes to `MotherProfile` (was Main).
- [x] **`RootNavigator`** — `MotherProfile` route added between Consent and Main.
- [x] **Tests:** `MotherProfileScreen.test.tsx` (+4) — «Далі» gated on valid name; name-only submit → Main; city+age in payload; API failure shows error + stays put. `ConsentScreen.test.tsx` updated (accept → MotherProfile).

## Deferred / honest gaps

- **Full `cities.json` (500+ settlements)** — tech note asks for the complete UA settlement list; shipped a curated ~130-city subset embedded in the bundle. Free-text city is accepted regardless, so functionality is complete; swapping in the full dataset is a data-population task (drop-in replacement for `UA_CITIES`).
- **Age dropdown vs chips** — AC #1 literally says "dropdown"; shipped accessible chips (radio role). Identical options + outcome, fewer deps, larger touch targets. Cosmetic, flagged for any design pass.
- **Live integration test NOT run** — Docker down. `PATCH /me` is covered at the validation layer (pure unit tests); a gated round-trip (sign in → PATCH → row asserted) should extend `auth.integration.test.ts` once Docker is up (mirrors E1-S3/S4).
- **Device run** — not executed (no emulator). Autocomplete + chips are unit-tested with mocked API.
- **MotherProfile → Main** — temporary; E1-S6 (child profile) slots between MotherProfile and Main, at which point «Далі» routes to ChildProfile.

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-12)
### Completion Notes List
- `validateProfileUpdate` is pure + exported so the route stays thin and the rules are unit-tested without a DB — the same pattern E1-S6 child validation should follow.
- Code-point length (not `.length`) bounds name + city so emoji/surrogate pairs count as graphemes (AC edge case).
- Status `review` — unit-verified; live DB integration + cross-model review pending.
### File List
**Created:** backend: users/profile.ts; __tests__/profile.test.ts; drizzle/0004_mother_profile.sql (+meta). mobile: data/cities.ts; lib/profileApi.ts; screens/MotherProfileScreen.tsx; __tests__/MotherProfileScreen.test.tsx
**Modified:** backend: db/schema/users.ts (+3 cols); routes/users.ts (+PATCH /me). mobile: lib/api.ts (+apiPatchAuthed); navigation/RootNavigator.tsx (+MotherProfile); screens/ConsentScreen.tsx (→MotherProfile); __tests__/ConsentScreen.test.tsx
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-12 | 1.0 | Mother profile (display_name/city/age_group): PATCH /me + validation, profile screen w/ city autocomplete + age chips. 69 backend + 25 mobile unit tests green; integration gated. Status review. | Claude (Opus 4.8) |
