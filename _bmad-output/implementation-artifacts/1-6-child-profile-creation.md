# Story 1.6: Створення профілю дитини (child profile)

Status: review

<!-- v1.0 2026-06-12 | Epic E1 | Sprint S1 | Backend + mobile both done. -->

## Story

As a **mom**, I want **to enter my child's details (name, DOB, gender)**, so that
**the AI knows the exact age and gives age-relevant advice** (medium risk).

## Acceptance Criteria (epics.md §E1-S6)

- **AC #1 — «Розкажи про малюка» screen:** name (1–30 chars, required); DOB (picker, required, not future, not >5y ago); gender (radio: Дівчинка / Хлопчик / Поки не скажу); «Це твоя перша дитина?» (toggle Так/Ні). ✅ — DOB shipped as day/month/year numeric fields (see gaps).
- **AC #2 — Age outside 6–24 months → modal** «Тяватяка зараз створена для мам з малюками 6–24 місяців. Хочеш все одно спробувати?» with «Так, продовжити» / «Повернутись». «Так» → continue with `out_of_target_age` status. ✅ — modal fires outside the **4–28-month supported band** (epic's literal AC #2 number); confirming saves with the flag (server-computed).
- **AC #3 — `POST /api/v1/children`** with `name`, `date_of_birth`, `gender`, `is_first_child`. ✅
- **AC #4 — Backend computes `age_months` dynamically.** ✅ never stored; returned on create.
- **AC #5 — After save → E1-S7.** ✅ routes to Main today (Concerns screen lands in E1-S7).
- **AC #6 — One account can have many children (MVP: one active profile; schema many).** ✅ `children.user_id` FK, no uniqueness — many rows allowed.

## What was DONE

### Backend (verified: typecheck/lint/85 unit tests/build green)

- [x] **Schema** (`db/schema/children.ts`): `name`, `date_of_birth` (DATE, calendar), `gender` (text enum), `is_first_child` (bool), `out_of_target_age` (bool default false). Migration `0005_child_profile.sql` (additive ADD COLUMNs; table is empty so NOT NULLs are safe).
- [x] **Validation + age math** (`users/child.ts`, pure/DB-free): `validateChildInput` (name 1–30 code points; strict `YYYY-MM-DD` rejecting impossible dates like 2025-02-30; future → `DOB_IN_FUTURE` + UA message; >5y → `DOB_TOO_OLD`; gender ∈ enum; is_first_child boolean), `ageMonths` (calendar-based, day-of-month aware, never negative), `isOutOfTargetAge` (4–28 band). `GENDERS` is the single enum source.
- [x] **Route** (`routes/children.ts`): `POST /` (requireAuth) → validate → 400 with the validation code, else compute age_months + out_of_target_age, insert, return the row (snake_case + `age_months`). Registered under `/api/v1/children`.
- [x] **Tests:** `child.test.ts` (+16) — age math (whole months, day-of-month boundary, never-negative), band membership, valid create + name trim, russian-letter name (edge case), every gender, future/too-old/impossible/malformed dates, name bounds, bad gender, non-boolean is_first_child, non-object body.

### Mobile (verified: typecheck/lint/30 tests/format green)

- [x] **`lib/childrenApi.ts`** — `GENDER_OPTIONS` (value+UA label), `isValidChildName`, `buildDateOfBirth` (parts → strict YYYY-MM-DD or null), `ageMonths`, `isOutOfTargetAge`, `isFutureDate`, `createChild`.
- [x] **`screens/ChildProfileScreen.tsx`** — name (gates «Далі»), DOB as day/month/year numeric fields, gender radio chips, first-child Так/Ні toggle, error copy, out-of-target confirmation `Modal` (AC #2), scrollable. On save → POST /children → reset to Main.
- [x] **`MotherProfileScreen`** — «Далі» now navigates to `ChildProfile` (was Main).
- [x] **`RootNavigator`** — `ChildProfile` route added between MotherProfile and Main.
- [x] **Tests:** `ChildProfileScreen.test.tsx` (+5) — «Далі» gated on name+DOB+gender; in-target child saves with no modal → Main; out-of-target shows modal, saves only on «Так, продовжити»; «Повернутись» dismisses without saving; future DOB shows the UA error. `MotherProfileScreen.test.tsx` updated (→ navigate ChildProfile). DOBs are computed relative to "now" so tests are stable on any run date.

## Deferred / honest gaps

- **Native date picker (tech note)** — shipped three numeric day/month/year fields for testability without a dev/native build (`@react-native-community/datetimepicker` needs a custom dev client + a jest mock; no emulator to verify). Validation is identical; swapping in the native picker is a polish task. Russian-letter names are accepted as-is (AC edge case) since the name field is plain text.
- **Gender-neutral AI forms for «Поки не скажу» (AC edge)** — the value is stored (`unspecified`); the AI prompt honoring it lands with E2/E9 prompt work, not here.
- **Live integration test NOT run** — Docker down. Create is covered at the validation/age-math layer (pure unit tests); a gated round-trip (sign in → POST /children → row + age_months asserted) should extend `auth.integration.test.ts` once Docker is up.
- **Device run** — not executed (no emulator).
- **ChildProfile → Main** — temporary; E1-S7 (concerns multi-select) slots between, at which point «Далі» routes to Concerns.
- **Out-of-target band semantics** — modal/flag keyed to the epic's explicit 4–28 AC #2 number, not the 6–24 marketing band; documented in `users/child.ts`.

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-12)
### Completion Notes List
- Age is computed, never persisted (AC #4) — both server (`users/child.ts`) and client (`lib/childrenApi.ts`) share the same calendar-based formula, so the modal decision and the stored flag agree.
- `validateChildInput` takes `now` as a parameter (no hidden clock) so it's deterministic + unit-testable; the route passes a single `new Date()`.
- Status `review` — unit-verified; live DB integration + cross-model review pending.
### File List
**Created:** backend: users/child.ts; routes/children.ts; __tests__/child.test.ts; drizzle/0005_child_profile.sql (+meta). mobile: lib/childrenApi.ts; screens/ChildProfileScreen.tsx; __tests__/ChildProfileScreen.test.tsx
**Modified:** backend: db/schema/children.ts (+5 cols); app.ts (+childrenRoutes). mobile: navigation/RootNavigator.tsx (+ChildProfile); screens/MotherProfileScreen.tsx (→ChildProfile); __tests__/MotherProfileScreen.test.tsx
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-12 | 1.0 | Child profile (name/DOB/gender/first-child): POST /children + validation + age math, profile screen w/ out-of-target modal. 85 backend + 30 mobile unit tests green; integration gated. Status review. | Claude (Opus 4.8) |
