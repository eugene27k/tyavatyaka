# Тяватяка (tyavatyaka)

<!-- CI badge activates once the repo is pushed to GitHub. Replace OWNER/REPO. -->
[![CI](https://github.com/OWNER/tyavatyaka/actions/workflows/ci.yml/badge.svg)](https://github.com/OWNER/tyavatyaka/actions/workflows/ci.yml)

AI-помічниця для українських мам з дитиною 6–24 місяців.

> **Status:** Foundation in progress. Sprint S0 — see `_bmad-output/implementation-artifacts/sprint-status.yaml`.

## Repository layout

```
tyavatyaka/
├── apps/
│   ├── mobile/          React Native (Expo SDK 56) + TypeScript
│   └── backend/         Node.js 20 + Fastify 4 API gateway (TypeScript)
├── packages/            Shared code (Phase 2+)
├── _bmad/               BMad Method framework (planning skills)
├── _bmad-output/        Planning + implementation artifacts (PRD, architecture, epics, stories)
└── docs/                Project documentation
```

## Prerequisites

- **Node** 20 LTS or newer
- **pnpm** 9.x (`npm install -g pnpm`)
- **Xcode** 15+ with iPhone 15 Pro simulator (for iOS builds — macOS only)
- **Android Studio** with Pixel 6 AVD (Android 14 / API 34) for Android builds

## Commands

| Command | Description |
|---|---|
| `pnpm install` | Install all workspace dependencies |
| `pnpm lint` | Run ESLint across all apps |
| `pnpm format` | Auto-format with Prettier |
| `pnpm format:check` | Verify formatting (CI gate) |
| `pnpm typecheck` | Run `tsc --noEmit` across all apps |
| `pnpm test` | Run Jest test suites across all apps |
| `pnpm --filter mobile start` | Start Expo Metro bundler for the mobile app |
| `pnpm --filter mobile ios` | Build + launch on iOS Simulator (macOS only) |
| `pnpm --filter mobile android` | Build + launch on Android Emulator |
| `pnpm --filter mobile prebuild` | Generate native `ios/` and `android/` folders |
| `pnpm --filter backend dev` | Start the Fastify API gateway in watch mode (tsx) |
| `pnpm --filter backend build` | Compile backend `src` → `dist` (tsc) |
| `pnpm --filter backend start` | Run the compiled backend (`node dist/server.js`) |
| `docker compose up -d postgres redis` | Start local Postgres (pgvector) + Redis for backend dev |
| `docker compose config` | Validate the compose file (no daemon required) |

### Backend API gateway (`apps/backend/`)

Stateless Fastify 4 service — the single entry point that later stories' endpoints
(auth, chat, memory, payments) hang off. Health check:

```bash
curl http://localhost:3000/api/v1/health
# { "status": "ok", "version": "0.0.1", "env": "development" }
```

See `apps/backend/README.md` for details. Local infra (Postgres + Redis) is in
the root `docker-compose.yml`.

## Architecture & planning

- **PRD:** `_bmad-output/planning-artifacts/prds/prd-tyavatyaka-2026-05-29/prd.md`
- **Architecture:** `_bmad-output/planning-artifacts/architectures/architecture-tyavatyaka-2026-05-29/architecture.md`
- **Epics & stories:** `_bmad-output/planning-artifacts/epics/epics-tyavatyaka-2026-05-29/epics.md`
- **Decision log:** `_bmad-output/planning-artifacts/prds/prd-tyavatyaka-2026-05-29/.decision-log.md`

## Tech stack (MVP)

- **Mobile:** React Native 0.85 + Expo SDK 56, React 19, TypeScript 6 (strict), React Navigation 6, Zustand 4 (Expo SQLite added in E2/E3 for offline cache)
- **Backend:** Node.js 20 + Fastify, PostgreSQL 16 + pgvector, Redis 7 + BullMQ
- **AI:** Gemini 2.5 Flash (primary), GPT-4o-mini (fallback), Claude Haiku 4.5 (red-flag classifier)
- **Infrastructure:** AWS Frankfurt (eu-central-1), ECS Fargate, Terraform
- **Observability:** Datadog APM, Sentry, PostHog (self-hosted EU)

## Localization

MVP ships **Ukrainian-only**. UI strings are hardcoded in JSX — no `i18next`, no `t()` indirection. The Phase 3 EN-launch will introduce internationalization (see `architecture.md` §6.7 and decision log `DEC-PRD-019`).

## License

UNLICENSED — private repository.
