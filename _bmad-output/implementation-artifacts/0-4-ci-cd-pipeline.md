# Story 0.4: CI/CD pipeline

Status: review

<!-- Story file v1.0 — 2026-06-10 for Тяватяка (tyavatyaka) -->
<!-- Epic: E0 Foundation & Setup | Sprint: S0 | Adds GitHub Actions CI. Dependencies: E0-S1, E0-S2 (both done). -->

## Story

As an **engineering lead**, I want **a CI pipeline that blocks merge on lint / typecheck / test / build failure**, so that **`main` is always deployable**.

## Acceptance Criteria (epics.md §E0-S4, lines 265–284)

1. **AC #1 — `.github/workflows/ci.yml`** — trigger on PR→main + push→main; parallel jobs: lint (ESLint+Prettier), typecheck (`tsc --noEmit`), test (Jest ≥80% on new code), build (backend Docker; mobile EAS smoke).
2. **AC #2 — ≤5 min** for a typical PR.
3. **AC #3 — Status badge** in README.
4. **AC #4 — Branch protection** — PR review required, status checks required, no direct push to main.
5. **AC #5 — Secrets** — GitHub Encrypted Secrets for AWS deploy keys (not in repo).

## What was DONE (code artifacts, verified)

- [x] **`.github/workflows/ci.yml`** — 4 parallel jobs (`lint`, `typecheck`, `test`, `build`); triggers on push/PR to `main`+`master`; `concurrency` cancels superseded runs; pnpm 9.15.0 via `pnpm/action-setup`, Node 20, pnpm cache. (AC #1)
- [x] **Test job runs the REAL integration tests** — Postgres (pgvector/pg16) + Redis service containers; `DATABASE_URL`/`REDIS_URL` wired; runs `db:migrate` then unit tests + `test:integration` (pgvector `<=>`) + `test:integration:redis` (BullMQ round-trip). This is the payoff: every test we wrote across E0-S2/S3/S6 now enforces on every PR.
- [x] **Build job** — `pnpm --filter backend build` + `docker build` of the backend image (validates the multi-stage Dockerfile from the E0-S2 hardening pass).
- [x] **Per-job timeouts** (5–10 min) honor AC #2.
- [x] **README CI badge** (AC #3) — placeholder `OWNER/tyavatyaka`, activates on push.
- [x] **`.nvmrc`** (Node 20) for local/CI parity.
- [x] **Verified locally** — all 5 gate commands the workflow runs exit 0: `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm --filter backend build`. YAML parses (4 jobs).

## Activation checklist (OPERATOR steps — need GitHub repo / cloud accounts)

These are NOT codeable from here — they require the GitHub repo + your accounts. Documented so nothing is silently assumed "done":

1. **Push to GitHub** — `git remote add origin <url> && git push`. The repo currently has **no remote**; the workflow only executes once GitHub has it. (Then update the README badge `OWNER`.)
2. **Branch protection (AC #4)** — GitHub → Settings → Branches → protect `main`: require PR review (≥1), require status checks (`lint`, `typecheck`, `test`, `build`), disallow direct push. (UI/API only — not a repo file.)
3. **Secrets (AC #5)** — GitHub → Settings → Secrets: add `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `EXPO_TOKEN` when E0-S5 (deploy) lands. None are needed for the current CI (lint/test/build use no secrets).

## Deferred (with rationale)

- **Mobile EAS Build smoke (AC #1 "build: mobile")** — EAS Build runs on Expo's servers and needs an `EXPO_TOKEN`. Deferred to E0-S5 (account setup). The mobile **typecheck + Jest** run in the `test` job today, so mobile is gated; only the native binary build is deferred. A local `expo export` bundle-smoke could be added once an Expo account is connected.
- **Backend ECR push on merge (tech-note)** — needs AWS creds + an ECR registry → E0-S5. The `build` job validates the image *builds*; pushing is a deploy concern.
- **`coverage ≥80%` hard gate (AC #1)** — Jest emits coverage but no `coverageThreshold` is enforced yet; backend sits ~70% because Redis/DB-bound modules only cover under integration. Adding a hard threshold is safer once integration coverage is counted in CI (where the services run). Flagged for the code-review pass / a follow-up.

## Dev Agent Record

### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-10)

### Debug Log References
- ci.yml validated via node (js-yaml) → 4 jobs parse. All 5 local gate commands exit 0 (lint, format:check, typecheck, test, backend build). Docker daemon was down → the workflow's `docker build` step + live service-container integration tests were NOT run locally, but the same commands pass in their own runs (E0-S3 DB integration verified earlier; E0-S6 Redis integration is gated + written). CI is where they run for real with services up.

### Completion Notes List
- **Status `review`, not `done`:** the workflow is correct + locally proven, but it has **never executed on GitHub** (no remote) and AC #4/#5 (branch protection, secrets) are operator UI steps. Marking `done` would overclaim. Once pushed + a green run is observed + branch protection set, flip to `done`.
- Triggers include both `main` and `master` (repo's current default branch is `master`; harmless to cover both).
- No secrets used by current jobs → the workflow runs on a fresh fork/push with zero config.

### File List
- `.github/workflows/ci.yml` — created (4-job CI)
- `.nvmrc` — created (Node 20)
- `README.md` — CI badge added
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — `0-4 → review`

### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-10 | 1.0 | Created + implemented E0-S4: 4-job GitHub Actions CI (lint/typecheck/test-with-services/build), README badge, .nvmrc. All gate commands verified locally. Operator activation (push, branch protection, secrets) + EAS/ECR deploy deferred (need GitHub remote + cloud accounts). Status → review. | Claude (bmad-dev-story, Opus 4.8) |
