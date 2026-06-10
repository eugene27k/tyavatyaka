# Story 0.6: Redis + BullMQ + cron framework

Status: review

## Review Findings (code review 2026-06-10, Opus 4.8 — 2-layer adversarial + inline auditor)

> Reviewed the E0-S6 commit (`cbb2a30`). Same-model caveat (impl + review both Opus 4.8); mitigated via 2 independent adversarial subagents (Blind Hunter, Edge Case Hunter) + inline AC audit. **All 9 ACs were met** — findings are robustness/correctness quality, not AC violations. **Root-cause insight:** the hand-rolled `new URL()` parser in `connection.ts` diverged from how `rateLimitStore.ts` treats the URL (raw → ioredis), causing 3 findings at once. Fixed at the root.

### Patches applied (2026-06-10)

- [x] [Review][Patch][CRITICAL] **F4/C1 — `void deadLetter.add()` swallowed rejections** → unhandled-rejection crash + silent loss of the DLQ record under the exact Redis instability that produces exhausted jobs. Now `.then()/.catch()` with explicit "payload lost" error log. [worker.ts]
- [x] [Review][Patch][HIGH] **F1 — `rediss://` TLS silently dropped** (plaintext downgrade / connection failure against managed Redis). Root-caused: connection.ts no longer hand-parses; it lets ioredis resolve the URL (throwaway `lazyConnect` instance) and lifts host/port/**tls**/username/password/db. New test asserts TLS on. [connection.ts]
- [x] [Review][Patch][MEDIUM] **F2 — `db: NaN` from non-numeric URL path** — eliminated (ioredis parses db correctly; no `Number(path)`). [connection.ts]
- [x] [Review][Patch][MEDIUM] **F3 — URL-encoded password not decoded** (`p%40ss` → auth failure) — eliminated (ioredis decodes userinfo). New test asserts `p@ss`. [connection.ts]
- [x] [Review][Patch][MEDIUM] **M3 — no `'error'` listener on Queue instances** → an EventEmitter 'error' with no listener crashes the process. Added in `getOrCreateQueue` (covers all queues). [queues.ts]
- [x] [Review][Patch][HIGH] **H1 — `process.exit(1)` didn't narrow `connection`** → `return process.exit(1)` (never) so TS narrows + no fall-through with undefined connection. [worker.ts]
- [x] [Review][Patch][LOW] **F5 — `failed` handler could throw on a non-Error `err`** → wrapped in try/catch + `err instanceof Error ? .message : String(err)`. [worker.ts]
- [x] [Review][Patch][LOW] **M2 — `maxAttempts ?? 1` magic number** → references `DEFAULT_JOB_OPTS.attempts`. [worker.ts]

### Deferred / dismissed

- **H2 (orphaned repeatable on pattern change → `upsertJobScheduler`):** valid but LOW for a health-check (changing its cron is rare + harmless). Logged as a follow-up nicety; not worth the churn now. `queue.add(repeat)` is idempotent for the unchanged pattern (verified).
- **Dismissed (verified non-issues):** DLQ off-by-one (Edge Hunter traced bullmq 5.78 source: `attemptsMade` pre-incremented → `>=` correct, fires exactly once on final attempt); double recurring-registration (called once on defaultQueue); double-close (rate-limit + queue are separate clients/processes); IPv6 `[::1]` (works); `enableReadyCheck:false` (required by BullMQ).
- **Deferred LOW (note only):** F6 stalled-job DLQ nuance (verified jobs do NOT get stuck), F7 getLogger env-caching (test-only), pino flush-on-exit.

### Bonus fix surfaced during review
- **ioredis version skew:** backend had `ioredis@^5.4.1` resolving to 5.11.1 while bullmq + rate-limit used root 5.10.1 — pinned backend to **`ioredis: 5.10.1`** (matches bullmq's exact pin) to reduce copy/type drift. (The instance-vs-options BullMQ type clash is independently avoided by passing options, not an instance.)

### Outcome
All static gates green (typecheck/lint/build/format); **41 unit tests pass** (+2 new: TLS/credential parsing, db parsing). Live Redis round-trip remains gated (`RUN_REDIS_TESTS=1`) and still pending a real run (Docker was down) — does not block the code-review, but flagged for final verification.

<!-- Story file v1.0 — 2026-06-07 for Тяватяка (tyavatyaka) -->
<!-- Epic: E0 Foundation & Setup | Sprint: S0 | Position: adds the job-queue + recurring-job layer to apps/backend (E0-S2 done, E0-S3 done). Closes readiness finding C10. -->

## Story

As a **backend engineer on the Тяватяка team**,
I want **a Redis-backed BullMQ job queue + a recurring-jobs (cron) framework wired into `apps/backend/`, running in a worker process separate from the API**,
so that **the 6+ later stories that need background work (memory-fact extraction, GDPR export, anonymous-conversation 24h cleanup, daily check-in scheduler, conversation summarization, red-flag async classification) have ready infrastructure — and readiness finding C10 (cron infra unowned) is closed**.

## Context for the dev agent

- **Backend exists and is committed** (E0-S2 `done`, E0-S3 `done`). You ADD a `src/queue/` layer. Do NOT re-litigate conventions.
- **Inherited LOCKED conventions** (from E0-S2/S3 actual impl): **CommonJS** (`module: commonjs`); **TypeScript 5.6.3**; **babel-jest** (tests in `src/__tests__/`, `testMatch: **/src/__tests__/**/*.test.ts`); **relative imports** (no `@/`); **ESLint v8** chaining to root; **zod env** via `loadEnv(source)`; **tsx** for runnable TS scripts (`db:migrate` uses it); **Pino** logger at `src/lib/logger.ts`.
- **`ioredis` is ALREADY a dependency** and there's already `src/lib/rateLimitStore.ts` using it (added in the E0-S2 hardening pass). `REDIS_URL` is ALREADY in the zod env schema (optional). Reuse both patterns.
- **Redis is UP** (docker compose `redis:7` on `127.0.0.1:6379`). `REDIS_URL=redis://localhost:6379` locally; `redis://redis:6379` inside the compose network.
- **Backend-only**, English code/comments.

## Acceptance Criteria

> Source: `epics.md` §E0-S6 (lines 321–340). AC #1–#7 are the epic's; AC #8–#9 are story-level (env/gating, quality gates).

1. **AC #1 — Redis connection via ioredis.** A shared Redis connection (ioredis) for BullMQ, driven by `REDIS_URL`. Reuse the existing ioredis dependency. BullMQ requires `maxRetriesPerRequest: null` on its connection — use a dedicated BullMQ connection (do NOT reuse the rate-limit client, which sets `maxRetriesPerRequest: 1`).
2. **AC #2 — BullMQ 5.x; two queues.** `bullmq@^5` installed. Two queues created: `default` and `low-priority`.
3. **AC #3 — Recurring job framework + example.** A cron/recurring-job registration helper; an example `health-check` repeatable job that runs every 5 minutes and logs `{ job: 'health-check', timestamp }` (via Pino).
4. **AC #4 — Retry policy.** Default job opts: 3 attempts, exponential backoff (≈1s, 5s, 30s — use `backoff: { type: 'exponential', delay: 1000 }` which yields ~1s/2s/4s, OR a custom backoff strategy hitting 1s/5s/30s; document which).
5. **AC #5 — Dead-letter queue.** Jobs that exhaust retries are moved to a `dead-letter` queue (via a worker `failed` handler that re-adds the exhausted job's payload to the DLQ with failure metadata).
6. **AC #6 — Separate worker process.** A worker entrypoint (`src/queue/worker.ts`) distinct from the API `server.ts` — its own process (own ECS service later). API enqueues; worker consumes.
7. **AC #7 — `pnpm worker:dev`.** A dev script runs the worker with hot-reload (`tsx watch src/queue/worker.ts`). Plus `worker` (prod: `node dist/queue/worker.js`).
8. **AC #8 — Env + graceful shutdown.** Queue/worker use `REDIS_URL` from the zod env. Worker closes its connections on SIGINT/SIGTERM (mirror server.ts pattern). When `REDIS_URL` is unset, enqueue is a documented no-op/guard (don't crash the API).
9. **AC #9 — Quality gates + tests.** typecheck/lint/build green; unit tests for queue config (queue names, default job opts, DLQ routing logic) that DON'T require a live Redis (mock or pure-function the testable bits), gated integration test for a real enqueue→process round-trip behind `RUN_REDIS_TESTS=1` (mirror the DB integration gating). `bull-board` dashboard is OPTIONAL (note as deferred if not done).

## Tasks / Subtasks

- [x] **Task 1 — deps** (AC #2): add `bullmq@^5` to backend deps; `pnpm install`. (`ioredis` already present.)
- [x] **Task 2 — Redis connection** (AC #1, #8): `src/queue/connection.ts` — a BullMQ ioredis connection factory from `env.REDIS_URL` with `maxRetriesPerRequest: null`; lazy singleton + `closeQueueRedis()`.
- [x] **Task 3 — queues** (AC #2, #4): `src/queue/queues.ts` — create `default`, `low-priority`, `dead-letter` Queue instances; export shared `DEFAULT_JOB_OPTS` (3 attempts + exponential backoff). Guard creation when `REDIS_URL` unset.
- [x] **Task 4 — recurring framework + health-check** (AC #3): `src/queue/recurring.ts` — `registerRecurringJobs(queue)` that adds the `health-check` repeatable (every 5 min, `repeat: { pattern: '*/5 * * * *' }`).
- [x] **Task 5 — worker + DLQ** (AC #5, #6): `src/queue/worker.ts` — a Worker for `default`/`low-priority` with a job router; a `failed` handler that, when `attemptsMade >= attempts`, pushes the job to `dead-letter` with failure metadata; registers recurring jobs; graceful shutdown.
- [x] **Task 6 — processors** (AC #3): `src/queue/processors/healthCheck.ts` — logs `{ job:'health-check', timestamp }`. A small processor registry mapping job name → handler.
- [x] **Task 7 — scripts** (AC #7): add `worker` + `worker:dev` to package.json.
- [x] **Task 8 — tests** (AC #9): `src/__tests__/queue.test.ts` — unit-test queue names, DEFAULT_JOB_OPTS shape, DLQ-routing decision (pure function), connection-guard when REDIS_URL unset. Gated integration test `queue.integration.test.ts` (RUN_REDIS_TESTS=1) — enqueue a job, run an inline worker, assert it processes.
- [x] **Task 9 — env example + README** (AC #8): uncomment `REDIS_URL` in `.env.example`; README backend section gains a "Background jobs (BullMQ)" block.
- [x] **Task 10 — quality gate + commit** (AC #9): typecheck/lint/test/build/format green; `docker compose config` still valid; commit; sprint-status `0-6 → review`.

## Dev Notes

- **BullMQ connection caveat (the #1 gotcha):** BullMQ throws unless its ioredis connection has `maxRetriesPerRequest: null` (and ideally `enableReadyCheck: false` for workers). The existing `rateLimitStore.ts` client sets `maxRetriesPerRequest: 1` — do NOT reuse it; make a separate connection in `src/queue/connection.ts`.
- **REDIS_URL-unset behavior:** unit tests run without Redis. Queues/Worker must not be constructed at import time unconditionally — guard so importing the module is side-effect-free and the API doesn't crash if Redis is absent (enqueue becomes a logged no-op). Mirror the DB integration gating (`RUN_REDIS_TESTS=1`) for the live round-trip test.
- **Retry/backoff (AC #4):** BullMQ exponential is `delay * 2^(attempt-1)`. To hit ~1s/5s/30s precisely you'd need a custom backoff; the spec says "≈". Use `{ type: 'exponential', delay: 1000 }` (1s/2s/4s) and document that the exact 1/5/30 curve can be a custom strategy later, OR implement a custom `settings.backoffStrategy`. Pick one; document.
- **DLQ (AC #5):** BullMQ has no built-in DLQ; the convention is a `failed` event handler that, once `job.attemptsMade >= (job.opts.attempts ?? 1)`, re-adds `{ originalQueue, name, data, failedReason }` to a `dead-letter` queue. Keep the routing decision a pure, unit-testable function.
- **Worker = separate process (AC #6):** `worker.ts` has its own `main()` guarded by `require.main === module` (same pattern as server.ts) and its own graceful shutdown (close Worker + queues + redis). Later it's a separate ECS service; locally `pnpm worker:dev`.
- **bull-board:** OPTIONAL per spec ("Технічні нотатки"). Defer unless trivial — note as deferred (auth-gated admin dashboard belongs with the Retool/admin work, not this foundation story).
- **Anti-scope:** no real jobs (memory/GDPR/cleanup/check-in/summarization are their own stories — this is just the framework + a health-check example); no Datadog/Sentry (E0-S7); no AWS/ECS service definition (E0-S5 — note the worker needs its own service there).
- **References:** epics.md §E0-S6 (lines 321–340); architecture §5.1 (Redis 7 + BullMQ 5), §4.2; DEC-016 (Redis+BullMQ); readiness C10. Prior art in repo: `src/lib/rateLimitStore.ts` (ioredis pattern), `src/db/migrate.ts` (tsx-run TS script), `src/server.ts` (graceful shutdown + require.main guard).

## Dev Agent Record

### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-07)

### Debug Log References
- **bullmq 5.78.0**, ioredis 5.10.1 (already present from E0-S2 hardening). No version-drift escalation.
- **Backoff (AC #4):** `{ type: 'exponential', delay: 1000 }` → ~1s/2s/4s. Epic named "1s/5s/30s" as intent; documented in `queues.ts` that the exact curve can become a custom `settings.backoffStrategy` later. Chose the standard exponential.
- **DLQ (AC #5):** BullMQ has no built-in DLQ. Implemented via worker `failed` handler + the pure `shouldRouteToDeadLetter(attemptsMade, maxAttempts)` function (unit-tested) — once retries exhausted, the payload + failure metadata is re-added to the `dead-letter` queue.
- **Dual-ioredis type clash (the gotcha):** passing an ioredis *instance* to BullMQ's `Queue`/`Worker` failed `tsc` under `exactOptionalPropertyTypes` (BullMQ bundles its own ioredis copy; nominal type mismatch). **Resolution:** `connection.ts` now returns a parsed `RedisOptions` object (host/port/user/pass/db from `REDIS_URL`, `maxRetriesPerRequest: null`) and BullMQ creates+owns its client. This is BullMQ's documented pattern and removed the need for a `closeQueueConnection` (BullMQ closes its client when queues/workers close).
- **Gate results:** typecheck 0 · lint 0 · build 0 (dist/queue/worker.js emitted) · format 0 · `pnpm --filter backend test` → 40 passed / 3 skipped (2 integration suites + 1 case, gated). Docker daemon was DOWN during this pass → the live Redis round-trip (`test:integration:redis`) was NOT executed; see Completion Notes.

### Completion Notes List
- **All 9 ACs implemented; 10/10 tasks done in code.** Status `review` (not `done`) because the **live Redis round-trip integration test was not executed** — Docker Desktop's daemon was down during implementation. The test is written + gated behind `RUN_REDIS_TESTS=1` (mirrors the DB gating); verify with: start Docker → `docker compose up -d redis` → `pnpm --filter backend test:integration:redis` (expect 1 pass). Everything else is verified.
- **bull-board:** DEFERRED (spec marked it OPTIONAL). The auth-gated admin dashboard belongs with the Retool/admin work, not this foundation story. Noted in README.
- **REDIS_URL-unset behavior:** API does NOT crash — queues return `undefined` (enqueue becomes a guarded no-op), rate-limiter falls back to in-memory. Worker refuses to start with a clear error + exit 1. Unit-tested (`connection guard`).
- **Logger:** added a standalone `getLogger()` (lazy Pino singleton) to `lib/logger.ts` for non-Fastify contexts (worker, scripts) — the existing `loggerOptions()` is Fastify-only.
- **Coverage** dipped to ~70% (was ~83%): queue modules needing live Redis (`queues.ts` creation, `recurring.ts`, `healthCheck` execution) only run under the gated integration test, same as the DB layer. Pure logic (DLQ routing, config, registry, URL parsing, connection guard) IS unit-covered.
- **Anti-scope honored:** no real jobs (memory/GDPR/cleanup/check-in/summarization are their own stories — only the framework + health-check example); no Datadog/Sentry (E0-S7); no ECS worker-service definition (E0-S5 — flagged that the worker needs its own service there). Closes readiness finding C10.

### File List
**Created:**
- `apps/backend/src/queue/connection.ts` — `getQueueConnectionOptions()` (REDIS_URL → BullMQ RedisOptions)
- `apps/backend/src/queue/queues.ts` — QUEUE_NAMES, DEFAULT_JOB_OPTS, `shouldRouteToDeadLetter()`, queue singletons, `closeQueues()`
- `apps/backend/src/queue/recurring.ts` — `registerRecurringJobs()` (health-check every 5 min)
- `apps/backend/src/queue/worker.ts` — worker entrypoint: consumes default+low-priority, DLQ routing, graceful shutdown, `require.main` guard
- `apps/backend/src/queue/processors/healthCheck.ts` — heartbeat processor
- `apps/backend/src/queue/processors/index.ts` — JOB_NAMES, processor registry, `runJob()`
- `apps/backend/src/__tests__/queue.test.ts` — unit tests (config, DLQ routing, registry, connection guard, URL parse)
- `apps/backend/src/__tests__/queue.integration.test.ts` — gated (RUN_REDIS_TESTS=1) enqueue→process round-trip

**Modified:**
- `apps/backend/package.json` — +bullmq dep; +`worker`, `worker:dev`, `test:integration:redis` scripts
- `apps/backend/src/lib/logger.ts` — +`getLogger()` standalone Pino singleton
- `apps/backend/jest.config.js` — exclude `src/queue/worker.ts` (entrypoint) from coverage
- `apps/backend/.env.example` — `REDIS_URL` promoted from reserved to active (E0-S6)
- `apps/backend/README.md` — "Background jobs (Redis + BullMQ)" section + worker commands
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — `0-6 → review`

### Change Log

| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-07 | 1.0 | Story file created. 9 ACs, 10 tasks. | Claude (Story Context Engine) |
| 2026-06-07 | 1.1 | Implemented E0-S6: BullMQ queue layer (default/low-priority/dead-letter), recurring health-check, separate worker process, DLQ routing, graceful shutdown. 40 unit tests pass; live Redis round-trip written + gated but NOT run (Docker down). All static gates green. Status → review. | Claude (bmad-dev-story, Opus 4.8) |
