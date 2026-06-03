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
| `pnpm --filter backend test` | Jest (unit; the DB integration test self-skips without a DB) |
| `pnpm --filter backend test:integration` | Jest DB integration test (needs Postgres up — see Database) |
| `pnpm --filter backend db:generate` | Generate a migration from the Drizzle schema (drizzle-kit) |
| `pnpm --filter backend db:migrate` | Apply all pending migrations to `DATABASE_URL` (idempotent) |
| `pnpm --filter backend db:rollback` | **Dev-only** reset: drop app tables + Drizzle journal, then re-migrate |
| `pnpm --filter backend db:seed` | Insert one user + one `family_facts` row (deterministic 1536-dim embedding) |

These are also wired into the root aggregate scripts (`pnpm lint`,
`pnpm typecheck`, `pnpm test` run across all workspaces).

## Local infrastructure (Docker)

```bash
docker compose up -d postgres redis   # infra only (used by E0-S3 / E0-S6)
docker compose up --build             # full stack including the backend image
docker compose config                 # validate compose file (no daemon needed)
```

## Database (PostgreSQL 16 + pgvector)

The single store for both relational data **and** embeddings (DEC-015). Drizzle
ORM defines the schema (`src/db/schema/`); drizzle-kit generates SQL migrations
into `apps/backend/drizzle/` (committed — the schema is reconstructable from
migrations alone).

```bash
docker compose up -d postgres        # pgvector/pgvector:pg16, host port 5433
pnpm --filter backend db:migrate     # apply 0000_enable_pgvector + 0001_init
pnpm --filter backend db:seed        # optional: a sample user + family_fact
pnpm --filter backend test:integration   # prove the <=> cosine query end-to-end
```

- **Connection:** `DATABASE_URL=postgres://tyavatyaka:tyavatyaka_dev@localhost:5433/tyavatyaka`.
  The compose Postgres is published on host port **5433** (not the default 5432)
  to avoid colliding with a native PostgreSQL install. Inside the compose network
  the backend still reaches it at `postgres:5432`. Pool size is `DB_POOL_MAX`
  (default 20, Architecture §6.2).
- **Migrations:** `0000_enable_pgvector.sql` is a hand-authored custom migration
  that runs `CREATE EXTENSION IF NOT EXISTS vector` (it must precede any
  `vector(...)` column). `0001_init.sql` is generated from the Drizzle schema and
  includes the five base tables, the `family_facts.embedding vector(1536)` column
  (DEC-023), and the HNSW cosine index `m=16, ef_construction=64` (DEC-024).
- **Migration convention:** **forward-only and additive.** Every later table/column
  lands as a new reviewed migration; the non-additive schema-diff CI gate arrives
  in E0-S4. `db:rollback` is a **dev-only** convenience (drops the app tables +
  Drizzle journal so `db:migrate` rebuilds) and refuses to run with
  `NODE_ENV=production`. There are no production down-migrations.
- **Integration test gating:** `db.integration.test.ts` runs only when
  `RUN_DB_TESTS=1` **and** the DB is reachable; otherwise it self-skips so plain
  `pnpm test` / CI without Postgres stays green. `pnpm --filter backend test:integration`
  sets the flag for you (cross-platform via `cross-env`).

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
