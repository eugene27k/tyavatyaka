# Story 1.14: Medical disclaimer placement audit (closes C13)

Status: review

<!-- v1.0 2026-06-13 | Epic E1 | Sprint S1 | Mobile-only. NEW v1.1. -->

## Story

As **Safety / Legal Lead**, I want **every screen audited for the medical
disclaimer (REG-17 / Apple 1.4.1)**, so that **we don't get an enforcement letter
or store rejection** (medium risk).

## Acceptance Criteria (epics.md §E1-S14)

- **AC #1 — Audit checklist of all MVP screens.** ✅ `audit-report-disclaimer-placement.md` (existing screens + future screens with required variant + landing epic).
- **AC #2 — Each screen ✅/❌/N/A.** ✅ matrix in the report.
- **AC #3 — Default disclaimer text** (incl. crisis line). ✅ `DISCLAIMER_FULL` = «Тяватяка — інформаційний сервіс. Вона не замінює лікаря або психотерапевта. У надзвичайній ситуації телефонуй 116-123.»
- **AC #4 — Variants full / compact / warning.** ✅ shipped in `components/Disclaimer.tsx`.
- **AC #5 — Audit deliverable in repo.** ✅ `_bmad-output/implementation-artifacts/audit-report-disclaimer-placement.md`.
- **AC #6 — Remediation via the design-system `<Disclaimer>` component (sub-tickets, not new stories).** ✅ gaps fixed inline.

## Method

Multi-agent audit (ultracode): one independent Sonnet auditor per existing screen
assessed REG-17 need + current presence + recommended variant; each flagged gap
was then **adversarially verified** (default to "no disclaimer needed" to avoid
over-adding to pure data-entry/transient screens). 15 agents; matrix + the single
confirmed gap drove the remediation.

## What was DONE (mobile-only; verified: typecheck/lint/76 tests/format green)

- [x] **`components/Disclaimer.tsx`** — three variants (`compact` / `full` / `warning`) with canonical UA copy + exported `DISCLAIMER_COMPACT` / `DISCLAIMER_FULL`. `warning` renders as an `alert` block (SOS-coloured). Back-compatible: default is `compact` (existing `<Disclaimer />` usages unchanged).
- [x] **Remediations from the audit:**
  - `WelcomeScreen` — compact → **full** (the single notice covering the onboarding funnel; now includes the crisis line).
  - `WelcomeAhaScreen` — **added** `full` (the confirmed gap: it's the first AI-message surface and had none).
- [x] **`audit-report-disclaimer-placement.md`** — full checklist: 14 existing screens (✅/N/A) + 8 future screens (Chat/EPDS×2/escalation/Paywall/Settings/account-deletion/push) with required variant + landing epic.
- [x] **Tests:** `Disclaimer.test.tsx` (+4: compact default, full crisis line, warning copy, override); `WelcomeAhaScreen.test.tsx` (+1: disclaimer present). Welcome test still green (full copy contains the compact substring).

## Audit outcome (existing screens)

- **Needed + now present:** Welcome (full), WelcomeAha (full), Email (compact, retained).
- **Correctly N/A:** Splash (transient), Otp/MotherProfile/ChildProfile/Concerns/PushPermission/TemperamentQuiz/TemperamentResult (data-entry — funnel covered by Welcome), Consent + ConsentUpdate (the explicit medical-consent gate *is* the disclosure).
- **Pending (stub):** Main → add `compact` footer when chat lands (E2-S1).

## Deferred / honest gaps

- **Future screens** (Chat, EPDS, red-flag escalation, Paywall, Settings, account-deletion copy) don't exist yet — listed in the report with their required variant so each future PR adds it. Re-run the `disclaimer-audit` workflow before store submission.
- **Email compact disclaimer** — the audit suggested removal as redundant; retained deliberately (defense-in-depth; removing legal text is higher-risk).
- **`warning` variant + SOS** — the component renders the warning text; the SOS action is added by the escalation screen (E4-S5), not built yet.
- **Screenshots (AC #2 "screenshot reference")** — not captured (no emulator); the matrix references screens by file. Add screenshots during a device pass.

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (orchestration) + claude-sonnet-4-6 (per-screen auditors + verifiers, ultracode workflow)
### Completion Notes List
- Used an adversarial audit so we didn't sprinkle disclaimers onto every data-entry step — the verified result is exactly two remediations, keeping the UX clean while covering the legal surface.
- Completes E1 for everything buildable now: only E1-S2 (language picker, deferred Phase 3) remains un-built in the epic.
- Status `review` — unit-verified; device screenshots + a legal-copy sign-off pending.
### File List
**Created:** mobile: __tests__/Disclaimer.test.tsx; _bmad-output/implementation-artifacts/audit-report-disclaimer-placement.md
**Modified:** mobile: components/Disclaimer.tsx (variants); screens/WelcomeScreen.tsx (→full); screens/WelcomeAhaScreen.tsx (+full); __tests__/WelcomeAhaScreen.test.tsx
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-13 | 1.0 | Disclaimer variants + multi-agent placement audit + 2 remediations (Welcome full, WelcomeAha full) + audit report. 76 mobile unit tests green. Closes C13. Status review. | Claude (Opus 4.8) |
