# Тяватяка — backend (API gateway)

Stateless Fastify API gateway. Fronts the AI / Memory / Red-Flag / Payment /
Notification services in later stories. This story (E0-S2) stands up the
scaffold: middleware stack, `/api/v1/health`, structured logging + errors,
env validation, and local Docker infra.

## Stack

- **Fastify 4.x** (Node 20 LTS runtime), TypeScript strict (CommonJS build)
- `@fastify/cors`, `@fastify/helmet`, `@fastify/rate-limit`, custom request-id
- **Pino** structured JSON logging with PII-redaction scaffold
- **zod** env validation (fail-fast)
- **Jest** (babel-jest transform) for tests; **tsx** for dev watch

## Commands (run from repo root)

| Command | Description |
|---|---|
| `pnpm --filter backend dev` | Watch-mode dev server (tsx) on `PORT` (default 3000) |
| `pnpm --filter backend build` | Compile `src` → `dist` (tsc) |
| `pnpm --filter backend start` | Run compiled server (`node dist/server.js`) |
| `pnpm --filter backend typecheck` | `tsc --noEmit` |
| `pnpm --filter backend lint` | ESLint |
| `pnpm --filter backend test` | Jest |

These are also wired into the root aggregate scripts (`pnpm lint`,
`pnpm typecheck`, `pnpm test` run across all workspaces).

## Local infrastructure (Docker)

```bash
docker compose up -d postgres redis   # infra only (used by E0-S3 / E0-S6)
docker compose up --build             # full stack including the backend image
docker compose config                 # validate compose file (no daemon needed)
```

## Health check

```bash
curl http://localhost:3000/api/v1/health
# { "status": "ok", "version": "0.0.1", "env": "development" }
```

## Environment

Copy `.env.example` → `.env`. Variables are validated by `src/config/env.ts`
at boot; invalid/missing required vars fail fast with a clear message.

## Conventions

- **Relative imports** within `src` (no `@/` alias here yet — added if the tree grows).
- **CommonJS** build output; `tsx` for dev. (See story Dev Notes for the ESM-vs-CJS rationale.)
- App factory (`buildApp`) is separate from `listen` (`server.ts`) so tests use `app.inject()`.
