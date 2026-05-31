---
title: "Тяватяка (tyavatyaka) — Epics & Stories (MVP)"
project: tyavatyaka
version: "1.0"
status: extracted-from-prd
created: 2026-05-29
updated: 2026-05-29
language: uk
source: "Extracted from prd.md v1.0 §2, §6, §7, §8, §9, §16"
---

# Епіки та User Stories — MVP Тяватяка

## 1. Огляд

Цей документ — самостійна, dev-ready виписка з PRD «Тяватяка» v1.0. Він містить:

- **10 CORE-епіків** MVP (Phase 0): **E0 (Foundation & Setup — NEW v1.1)** + 9 product epics (onboarding, conversational AI, persistent family memory, red-flag detection, daily check-in, EPDS-скринінг, air-alarm playbook, платежі, temperament quiz). **MVP — Ukrainian only, без bilingual scaffolding** (E10 deferred to Phase 3 G1 EN-launch per v1.2).
- **94 active MVP user stories** (85 from PRD − 4 E10 deferred − 1 E1-S2 deferred + 7 in E0 + 2 in E1-S13/S14 + 1 in E4-S12 + 1 in E8-S12 = 91 + 1 E8-S5 still listed as deferred + 1 E1-S2 still listed as deferred = 93 entries in epics.md; 91 truly active for sprint work).
- **~460 acceptance criteria** (детальні чек-листи на кожну story).
- **План на 16 тижнів** (8 двотижневих спринтів S0–S7) з beta-тестингом на 30 мамах перед launch.
- **High-level огляд Phase 2 (8 епіків)** та **Phase 3 (6 епіків)** для контексту roadmap (E10 bilingual scaffolding rolled into Phase 3 G1).

**Загальна оцінка MVP:** ~400 SP, 16 тижнів, beta-готова версія до Q3 2026.

> **v1.2 changelog (2026-05-29 — Eugene review):** (1) Renamed app **Тявка → Тяватяка** across all docs (149 substitutions; "Тявка" was prior-AI hallucination, real name is Тяватяка matching latin `tyavatyaka`). (2) **Dropped EPIC E10 (Bilingual UA+EN)** from MVP — Option 1A: hardcode UA strings, no `t()` indirection; E10 work folds into Phase 3 G1 EN-launch refactor. (3) **Deferred E1-S2 (Language Selection)** — no language to choose in UA-only MVP. (4) Added **E8-S12 (Paid tier message limit — 250 msg/week rolling)** to bound LLM cost at ~$2/month per paid sub. See `.decision-log.md` DEC-RENAME-001, DEC-PRD-019, DEC-PRD-020, DEC-PRD-021, DEC-EPIC-008.

> **v1.1 changelog (2026-05-29):** Closes critical findings C7–C13 + C14–C18 from implementation-readiness-report-2026-05-29.md. Added EPIC E0 (Foundation & Setup) for S0; added E1-S13 (consent re-acceptance) + E1-S14 (disclaimer audit); added E4-S12 (regression dataset, launch-gate); rebalanced S4/S5 (E6 moved S4→S5); reconciled 5 PRD self-contradictions (paywall trigger, EPDS cadence, conversation lifecycle, free-tier memory cap, monoPay status). Full decision trail in `.decision-log.md`.

---

## 2. MVP Scope (In & Out)

### 2.1 In Scope (MVP — 4 місяці)

Реалізація 10 CORE-епіків, що покривають:
- Реєстрація і онбординг профілю мами та дитини (E1)
- Conversational AI з контекстом дитини (E2)
- Persistent family memory (E3)
- Red-flag detection та ескалація на безкоштовні UA-ресурси (E4)
- Daily 5-min check-in (E5)
- EPDS-скринінг (валідована українська версія) (E6)
- Air-alarm playbook (E7)
- Платежі через Apple Pay / monoPay / Google Pay (E8)
- Temperament quiz (E9)
- Bilingual UA+EN архітектура (запуск UA-only) (E10)

### 2.2 Out of Scope (для MVP)

| # | Виключено | Причина |
|---|---|---|
| 1 | Жива телемедицина з лікарем | Логістично складно, scope inflation |
| 2 | Окремий додаток для дитини (ігри) | Інший ринок |
| 3 | E-commerce / магазин товарів | Розмиє ціннісну пропозицію |
| 4 | AI image generation | Етичний ризик |
| 5 | Скринінг аутизму / специфічних розладів | Регуляторний ризик в UA, потрібен SaMD path |
| 6 | Російська мова в UI | Політично токсично; code-switching в чаті — дозволено |
| 7 | Apple Watch / wearables | Низьке проникнення в UA |
| 8 | Live chat з certified human expert (Joy-style) | OpEx неможливий при 99 грн/міс |
| 9 | Публічні профілі мам або соцмережа | Модерація = операційний головний біль |
| 10 | Купони/integration з рітейлом | Не відповідає core value |
| 11 | Voice input / TTS | Phase 2 |
| 12 | Co-parent invite (батько, бабуся) | Phase 2 |
| 13 | Sleep / feeding tracker | Phase 2 |
| 14 | Templates бібліотека («лист свекрусі») | Phase 2 |
| 15 | B2B / HR-portal | Phase 2 |

### 2.3 Platform Scope (MVP)

- **Mobile only:** iOS 15+, Android 10+
- React Native (Expo SDK 51+)
- **Без веб-версії** (тільки лендінг-сторінка для маркетингу)
- **Тільки портретний режим**
- Темна тема — Phase 2

---

## 3. Prioritization Methodology

Кожна user story в MVP отримує:

- **Priority:**
  - `P0` — must-have for launch (без неї не launchаємо)
  - `P1` — important, can defer 1 sprint
  - `P2` — nice-to-have for MVP
- **Story Points (SP):** Fibonacci 1, 2, 3, 5, 8, 13
- **Complexity tag:**
  - `S` (small) — 1–2 SP
  - `M` (medium) — 3–5 SP
  - `L` (large) — 8–13 SP
- **Risk:** `low` / `medium` / `high` / `critical`

> Risk = ймовірність × вплив (інженерний, regulatory, safety). `critical` = безпекові story (E4, частина E6).

---

## 4. Sprint Plan (S0–S7) — v1.1 rebalanced

8 двотижневих спринтів × 2 тижні = 16 тижнів. **Realistic 6–8 person team velocity ≈ 80–100 SP/sprint** (greenfield, new stack). Sprints over 100 SP marked ⚠ — потребують додаткової vigilance або scope trim during execution.

| Sprint | Тиждень | Епіки в роботі | SP | Ключові deliverables | Gates / Notes |
|---|---|---|---|---|---|
| **S0** | 1–2 | **E0 (Foundation & Setup) — NEW** | ~30 | Expo+Fastify+Postgres+pgvector+Terraform+CI/CD+BullMQ+observability scaffold | First "hello world" through full stack |
| **S1** | 3–4 | E1 (Onboarding, **E1-S10 stub**, **E1-S2 deferred**) + **E1-S13/S14 (consent / disclaimer audit) — NEW** | ~60 | Onboarding, profile, static welcome stub | E1-S10 ships with static welcome (dynamic version → S3); **E1-S2 (language picker) deferred to Phase 3 per v1.2; E10 (i18n) entirely deferred to Phase 3 — UA strings hardcoded** |
| **S2** | 5–6 | E2 (AI Chat baseline), E3 (Memory v1) | ~60 | Перша робоча AI-розмова | E2-S8 SP bumped 3→5 (soft summarization) |
| **S3** | 7–8 | E2 finalize, E3 finalize, E9 (quiz), **E1-S10 dynamic upgrade** | ~85 | Quiz, повний memory, streaming, personalized welcome | **⚠ DoD GATE: Scientific Advisory Board contracts signed (min 2 of 3: Ройз / Лутська / Гаврилюк) — without this, S4 cannot pass safety DoD per DEC-080** |
| **S4** | 9–10 | E4 (Red-Flag stack) + E7 (Air-Alarm) + **E4-S12 (regression dataset) — NEW** | ⚠ ~110 | Detection, classifier, escalation, air-alarm UA fast-path, 200-phrase regression dataset | E6 moved S4→S5 to spread safety load; **⚠ S4 still hot — consider deferring E4-S11 (post-crisis email, P1) to S6 if team velocity slips** |
| **S5** | 11–12 | E5 (Check-In) + **E6 (EPDS) — moved from S4** + E8 (Payments, sans monoPay) | ⚠ ~101 | Daily flow, EPDS screening, paywall, Apple Pay / Google Pay | monoPay (E8-S5) deferred to Phase 2 per DEC-PRD-018; **⚠ S5 hot — consider deferring E8-S7 (cancellation/retention, P1) to S6 if needed** |
| **S6** | 13–14 | Beta testing з 30 мамами + slipped-story buffer | Reserved | Bug fix, NPS validation, P1-slip absorption | Beta launch gate: NPS ≥ 20, ≥4/5 satisfaction (per DEC-078) |
| **S7** | 15–16 | Bug bash, launch prep | Reserved | App Store submission, маркетинг асети, DPIA finalization | **⚠ LAUNCH GATE: DPIA signed off, all REG items closed, E4-S12 dataset passing CI ≥90% precision / ≥75% recall** |

**Capacity reality check:**
- **Sum of weighted SP MVP:** ~400 SP after v1.2 (~416 SP after v1.1, was ~490 SP per original PRD §6.1 estimate). v1.2 delta: −15 SP (E10 deferred) − 3 SP (E1-S2 deferred) + 3 SP (E8-S12 added) = −15 SP net.
- **8 sprints × realistic 80 SP avg:** = 640 SP capacity, MVP fits with margin
- **Concentration risk:** S4 (110) and S5 (101) are upper-end; if team velocity is closer to 80 SP than 100 SP, plan P1 deferrals from those sprints into S6 buffer
- **Greenfield velocity warning:** First 2 sprints (S0+S1) typically run 30% slower than steady-state due to tooling friction; plan for some E1 stories to slip from S1 to S2

---

## 5. Definition of Done (per story)

User story вважається «Done» коли:

- [ ] Усі acceptance criteria implemented і tested
- [ ] Edge cases handled per documentation
- [ ] Unit tests written, coverage ≥80% для нового коду
- [ ] Integration tests (де релевантно)
- [ ] Code reviewed by ≥1 engineer
- [ ] Merged to main без блокерів
- [ ] Documented у Confluence/repo (API specs, schema changes)

### 5.1 Sprint-level Gates (v1.1 — added during readiness remediation)

| Gate | Trigger | What blocks if not met |
|---|---|---|
| **Scientific Advisory Board contracts signed (min 2 of 3)** | End of S3 retro | Cannot start S4 safety stories (E4 red-flag, E6 EPDS) without advisor review of system prompts and red-flag definitions per PRD §E2-S5 + §E4-S1. Concrete blocker: E4-S12 regression dataset requires advisor consensus labeling. |
| **E4-S12 regression dataset passing CI (precision ≥ 90 %, recall ≥ 75 %)** | End of S4 | Cannot promote any safety code to prod. Hard CI gate. |
| **DPIA signed off + DPO appointment recommendation closed** | End of S7 | Cannot launch — GDPR Art. 35 requirement for high-risk mental-health processing. |
| **Beta cohort feedback ≥ 4/5 satisfaction, NPS ≥ 20** | End of S6 (beta) | Cannot proceed to S7 launch prep; either fix critical UX issues or formally accept lower bar. |
| **All P0 stories closed; all REG (regulatory) requirements verified** | End of S7 | Cannot submit to App Store / Google Play. |
| **All disclaimer placements audited per E1-S14** | End of S5 (latest) | Apple Guideline 1.4.1 enforcement risk. |
- [ ] Analytics events додані per Section 14.3 PRD
- [ ] Privacy/Security impact assessed; якщо sensitive — окремий review
- [ ] Accessibility check (VoiceOver/TalkBack basic flow)
- [ ] Translations UA готові (EN — placeholder OK у MVP)

**Per Epic DoD:**
- Усі stories у епіку — DoD pass
- End-to-end test of happy path passing у staging
- Performance metrics met (per NFR §10.1)
- Security review (для sensitive epics: E2, E3, E4, E6, E8)
- Product Lead acceptance
- Safety review (для E4, E6, E7) — Scientific Advisor sign-off

**Per MVP Release DoD:**
- Усі 10 CORE-епіки — DoD pass
- Beta з 30 мамами завершена, ≥4/5 satisfaction rating
- NPS ≥20 (від beta cohort)
- Red-flag регресія: precision ≥90%, recall ≥75% (E4-S9)
- App Store / Google Play submitted і approved
- DPIA completed і signed off
- Privacy Policy, Terms, Medical Disclaimer — published
- Scientific Advisory Board сontracts підписані (≥2 з 3)
- Customer support email + Slack channel живий
- Monitoring dashboards live
- Incident response runbook documented
- On-call rotation встановлено для перших 4 тижнів

**Quality Gates (CI):** deploy блокується якщо unit coverage <80%, E2E tests fail, red-flag regression fail, TypeScript/lint errors, security scan high-severity, PII в logs.

---

## 6. MVP Epics (E0–E9) — E10 dropped per v1.2 (deferred to Phase 3 G1)

---

### EPIC E0 — Foundation & Setup (NEW v1.1 — closes C7, C10)

> **Status:** Added during readiness remediation to close critical finding C7 (no setup epic — Sprint S0 was a black box) and C10 (cron infrastructure unowned). All 7 stories scheduled for Sprint S0. See `.decision-log.md` DEC-EPIC-001.

**Бізнес-мета:** на S0 встановити всі greenfield-обмовки (mobile + backend + DB + infra + CI/CD + observability + cron scheduler), щоб S1 (E1 onboarding) розгортала feature-код на чистій платформі без рефакторингу.

**Метрики успіху:**

- Усі 7 stories E0 закриті до кінця S0 (тиждень 2).
- "Hello World" на iOS+Android повертає JSON з backend через TLS.
- Перша Postgres+pgvector міграція розгорнута (test fact insert + HNSW query success).
- CI pipeline блокує merge при lint / test / typecheck failure.
- Один тестовий cron job (BullMQ recurring) запустився за розкладом і записав event у logs.
- Sentry / Datadog показують перший test-event зі staging environment.

**Stories:** 7 (E0-S1 → E0-S7) | **SP:** ~30 | **Sprint:** S0

---

#### E0-S1 — Expo project bootstrap | P0 | 5 SP | M | low risk

**Story:** Як mobile engineer, я хочу мати готовий React Native Expo проект з TypeScript, навігацією і state management, щоб S1 stories одразу починали feature-code.

**Критерії прийняття:**

1. `npm create expo-app -t expo-template-blank-typescript` як основа; SDK 51+.
2. React Navigation 6.x встановлено; root navigator (Stack) з 3 placeholder screens (Welcome / OTP / Main).
3. Zustand 4.x встановлено; example slice `useAuthStore` з `isAuthenticated` boolean.
4. `expo-secure-store` встановлено для тестового JWT storage.
5. `i18next` встановлено з порожніми UA+EN resource files.
6. ESLint + Prettier + TypeScript strict mode конфігуровані.
7. `App.tsx` показує hello-world з placeholder UA текстом.
8. Build на iOS Simulator + Android Emulator успішний.

**Технічні нотатки:**

- Repo structure: `apps/mobile/`, `apps/backend/` (monorepo з pnpm workspaces).
- Path aliases налаштовані (`@/components`, `@/screens`, etc).

**Dependencies:** None (foundation story).

---

#### E0-S2 — Fastify backend bootstrap | P0 | 3 SP | S | low risk

**Story:** Як backend engineer, я хочу мати Node.js + Fastify проект з middleware-стеком (auth-stub, rate-limit, request-id, structured logging), щоб S1+ stories додавали лише business logic.

**Критерії прийняття:**

1. Fastify 4.x + Node 20 LTS + TypeScript strict mode.
2. Routes structure: `/api/v1/` prefix; placeholder `GET /api/v1/health` returns `{ status: 'ok', version, env }`.
3. Middleware зареєстровано: `@fastify/cors`, `@fastify/helmet`, `@fastify/rate-limit`, custom request-id.
4. Pino structured logging (JSON output, PII filter scaffold).
5. Error handler returns structured `{ error, code, request_id }`.
6. Dockerfile + docker-compose.yml для local dev (Postgres + Redis + backend).

**Технічні нотатки:**

- `pnpm` monorepo.
- Environment variables loaded via `dotenv` + zod-validated schema.

**Dependencies:** None.

---

#### E0-S3 — PostgreSQL 16 + pgvector + migrations framework | P0 | 5 SP | M | medium risk

**Story:** Як backend engineer, я хочу мати працюючу схему PostgreSQL + pgvector з migrations framework, щоб усі наступні stories додавали tables через міграції з review.

**Критерії прийняття:**

1. PostgreSQL 16.x + pgvector 0.7+ extension встановлено (local docker compose + RDS schema).
2. Drizzle ORM 0.30+ встановлено як migrations + query builder; `drizzle.config.ts` налаштовано.
3. Migration #1 (`0001_init.sql`): створює базову схему — `users`, `children`, `conversations`, `messages` (мінімальні фрагменти, fully expanded у наступних stories).
4. Migration #2 (`0002_pgvector.sql`): enables `CREATE EXTENSION IF NOT EXISTS vector;` + sample HNSW index на placeholder embedding column.
5. CLI commands `pnpm db:migrate`, `pnpm db:rollback`, `pnpm db:generate` працюють.
6. Test seed script може insert testfile (user + 1 dummy fact з embedding).
7. Integration test query через `<=>` cosine operator повертає expected match.

**Технічні нотатки:**

- Connection pool через `pg-pool` (max 20 для local, налаштовується для prod).
- Migrations checked into repo; CI блокує merge при non-additive schema diff без approval.

**Dependencies:** E0-S2.

---

#### E0-S4 — CI/CD pipeline | P0 | 3 SP | S | low risk

**Story:** Як engineering lead, я хочу мати CI pipeline що блокує merge при lint / test / security failure, щоб main завжди deployable.

**Критерії прийняття:**

1. GitHub Actions workflow `.github/workflows/ci.yml`:
   - Trigger: PR → main, push to main.
   - Jobs (parallel): lint (ESLint + Prettier), typecheck (`tsc --noEmit`), unit-test (Jest, ≥80% coverage required), build (mobile EAS Build smoke + backend Docker).
2. CI runs у ≤5 minutes для typical PR.
3. Status badges у README.md.
4. Branch protection rules: PR review required, status checks required, no direct push to main.
5. Secrets: GitHub Encrypted Secrets для AWS deploy keys (не дублюються в repo).

**Технічні нотатки:**

- EAS Build (Expo) для mobile preview builds на PR.
- Backend Docker image pushed до ECR on merge.

**Dependencies:** E0-S1, E0-S2.

---

#### E0-S5 — AWS Frankfurt infra (Terraform) | P0 | 8 SP | L | medium risk

**Story:** Як DevOps, я хочу мати Terraform-керовану AWS Frankfurt інфраструктуру (ECS Fargate + RDS Postgres + ALB + ElastiCache + S3 + AWS Secrets Manager), щоб staging / prod були reproducible.

**Критерії прийняття:**

1. Terraform 1.7+ projects: `infra/staging/`, `infra/prod/` (shared `infra/modules/`).
2. Modules:
   - `vpc` (VPC + public/private subnets + NAT).
   - `ecs-fargate` (cluster + service + task definition stub).
   - `rds-postgres` (Multi-AZ HA, automated backup, pgvector enabled).
   - `elasticache-redis` (single instance staging, cluster prod-ready).
   - `alb` (target group, HTTPS listener).
   - `s3` (user exports + backups bucket з lifecycle rules).
   - `secrets-manager` (KMS-encrypted, IAM-gated).
3. `terraform apply` для staging успішний end-to-end.
4. Staging endpoint `https://api-staging.tyavatyaka.com/api/v1/health` повертає 200 OK.
5. State zберігається у S3 backend з DynamoDB locking.
6. README documents how to apply (включаючи rotate secrets).

**Edge cases:**

- Region outage у Frankfurt → DR plan documented but не implemented в MVP (per R9, see architecture.md §10).

**Технічні нотатки:**

- IAM strict least-privilege; engineer access via SSO.
- Cost target: ≤ $50 / міс staging, ≤ $2K / міс prod baseline.

**Dependencies:** E0-S2, E0-S3.

---

#### E0-S6 — Redis + BullMQ + cron framework | P0 | 3 SP | S | medium risk (closes C10)

**Story:** Як backend engineer, я хочу мати Redis-based job queue з BullMQ + recurring jobs framework, щоб 6+ майбутніх stories (memory facts cron, GDPR export job, anonymous cleanup, daily check-in scheduler, summarization, тощо) мали готову інфраструктуру.

**Критерії прийняття:**

1. Redis 7.x connection встановлено через `ioredis`.
2. BullMQ 5.x встановлено; queue `default`, queue `low-priority` створено.
3. Recurring jobs framework: example `health-check-cron` запускається кожні 5 хвилин і логує `{ "job": "health-check", "timestamp": ... }`.
4. Job retry policy: 3 retries з exponential backoff (1 s, 5 s, 30 s).
5. Dead-letter queue для jobs що fail після max retries.
6. Worker process окремий від API process (ECS Fargate окремий service).
7. Local dev: `pnpm worker:dev` запускає worker з hot-reload.

**Технічні нотатки:**

- BullMQ UI dashboard (`bull-board`) для admin (auth-gated).
- **Closes critical readiness finding C10** (cron infrastructure unowned).

**Dependencies:** E0-S2, E0-S5.

---

#### E0-S7 — Observability baseline (Datadog + Sentry + Pino) | P0 | 3 SP | S | low risk

**Story:** Як engineering lead, я хочу мати готовий observability стек на staging (Datadog APM, Sentry error tracking, structured logging), щоб всі наступні stories відразу отримували trace / error visibility.

**Критерії прийняття:**

1. Datadog APM agent інстальовано в backend Docker image; traces з'являються у Datadog dashboard для staging.
2. Sentry SDK (Node + React Native) налаштовано; test error з backend і mobile з'являється у Sentry EU region.
3. Pino structured JSON logging → CloudWatch logs (staging) → Datadog Log Forwarder.
4. Custom metrics framework: `metrics.increment('event_name')`, `metrics.histogram('latency_ms', value)`.
5. PostHog self-hosted setup — **deferred to S1** (E0-S7 covers backend / mobile observability only; PostHog analytics events instrumented during E1-S5 onboarding).
6. Alert routing скелет (Slack-channel `#alerts-staging`) — production alerts налаштовуються пізніше.

**Технічні нотатки:**

- Datadog API keys і Sentry DSNs зберігаються у AWS Secrets Manager (per E0-S5).
- Sample rate для APM: 100 % staging, налаштовується per env для prod (initial 50 %).

**Dependencies:** E0-S5.

---

### EPIC E1 — Onboarding та профіль дитини

**Бізнес-мета:** мама за ≤7 хв створює профіль так, що AI отримує базовий контекст (вік дитини, основні занепокоєння, місто, мова) і може видати релевантну першу відповідь.

**Метрики успіху:**
- ≥75% користувачів, які почали онбординг, завершують його
- Медіанний час онбордингу ≤7 хвилин
- ≥60% завершили перший AI-діалог у перші 24 години після онбордингу

**Stories:** 12 | **SP:** ~55 | **Sprint:** S1

---

#### E1-S1 — Splash-екран і перший запуск | P0 | 2 SP | S | low risk

**Story:** Як нова користувачка, що відкрила додаток уперше, я хочу побачити стартовий екран із чітким value proposition та CTA «Почати», щоб зрозуміти, чи цей продукт для мене, перш ніж надавати дані.

**Критерії прийняття:**
1. Splash-екран із логотипом *«Тяватяка»* протягом 1.5 секунди.
2. Welcome-екран із елементами: заголовок *«Тяватяка — твоя 24/7 підтримка у материнстві»*, підзаголовок *«AI-помічниця для мам із дитиною 6–24 місяців. Українською. Конфіденційно.»*, статична ілюстрація мама з дитиною, кнопка *«Почати»* (primary), текст-посилання *«Вже маю акаунт → Увійти»*.
3. На Welcome-екрані маленьким шрифтом: *«Тяватяка не замінює лікаря або психотерапевта»*.
4. Якщо валідний JWT — Splash 1.5 сек → головний екран чату.
5. *«Почати»* → E1-S2 (вибір мови).
6. *«Увійти»* → екран логіну (email + кнопка *«Надіслати код»*).

**Edge cases:**
- Без інтернету — Welcome показується, але *«Почати»* видає *«Потрібен інтернет для реєстрації»*.
- Повернення після видалення додатка з тим самим email — система визначає існуючий акаунт, пропонує увійти.
- Прострочений JWT — redirect на логін з повідомленням *«Сесія завершена, увійди знову»*.

**Технічні нотатки:**
- AsyncStorage перевірка `auth_token`.
- React Navigation stack: `SplashScreen` → `WelcomeScreen` | `MainTabs`.
- Ілюстрація як SVG (експорт із Figma), не PNG.

**Dependencies:** Design system (S0), JWT auth backend (paralleled in S1).

---

#### ~~E1-S2 — Вибір мови інтерфейсу~~ | **DEFERRED TO PHASE 3** | ~~P0~~ | ~~3 SP~~ | ~~S~~ | ~~low risk~~

> **🚫 Deferred to Phase 3 (v1.2 — closes DEC-PRD-020, 2026-05-29).** MVP is UA-only (DEC-PRD-019 / Option 1A). UA strings hardcoded in JSX, no `t('key')` indirection, no `en.json` resource file. There is nothing for a language picker to switch between. E1-S1 Welcome flows directly to E1-S3 Email+OTP signup (skip language step). When Phase 3 G1 (EN-launch для Польщі/Чехії/Балтії) prep happens, this story will be re-implemented alongside the i18n refactor.
>
> Story content preserved below as Phase 3 reference. Effective MVP impact: E1 loses ~3 SP; S1 sprint load drops accordingly.

<details>
<summary>Story content (Phase 3 reference — click to expand)</summary>

**Story:** Як нова користувачка, я хочу обрати мову інтерфейсу при першому запуску, щоб користуватись додатком зрозумілою мені мовою.

**Критерії прийняття:**
1. Після *«Почати»* — екран вибору мови.
2. Доступні: *«Українська»* (default, selected), *«English»*.
3. Російська мова в UI відсутня (див. §12.3 Content Policy).
4. Якщо системна мова `uk` або `ru` — default *«Українська»*. Для інших — *«English»*.
5. Поле обрано → кнопка *«Далі»* (primary, enabled).
6. *«Далі»* зберігає мову у `AsyncStorage.user_language` + надсилається на бекенд при створенні акаунта.
7. Інтерфейс негайно перемикається на обрану мову.
8. Текст під вибором: *«Можна змінити пізніше у налаштуваннях»*.

**Edge cases:**
- Вибір English не перекладає старі повідомлення, лише UI.
- При reinstall — мова визначається повторно за системними налаштуваннями.

**Технічні нотатки:**
- i18n: `react-i18next` з JSON-resources `uk.json`, `en.json`.
- Усі strings через `t('key')`.
- API: `POST /api/v1/users` з полем `language: 'uk' | 'en'`.

**Dependencies:** E1-S1, Phase 3 G1 (i18n refactor + EN content).

</details>

---

#### E1-S3 — Реєстрація через email + OTP | P0 | 5 SP | M | medium risk

**Story:** Як нова користувачка, я хочу зареєструватися без пароля через email і 6-значний код, щоб швидко почати користуватися без створення/запам'ятовування пароля.

**Критерії прийняття:**
1. Екран реєстрації з полем *«Email»* після вибору мови.
2. Клієнтська валідація email regex `^[^\s@]+@[^\s@]+\.[^\s@]+$`.
3. *«Надіслати код»* → `POST /api/v1/auth/otp/request` з email.
4. Email українською з 6-значним кодом, валідним 10 хвилин.
5. Екран введення коду — 6 окремих полів, автоперехід при введенні цифри.
6. Після 6 цифр — auto-`POST /api/v1/auth/otp/verify` з email + code.
7. Невірний код → *«Невірний код, спробуй ще раз»* + можливість перезапиту.
8. Після 3 невдалих спроб — блокування на 15 хв *«Забагато спроб. Спробуй за 15 хв»*.
9. *«Надіслати код повторно»* активується через 60 сек.
10. Успіх → JWT TTL 30 днів + refresh token TTL 90 днів.
11. JWT і refresh у Keychain (iOS) / EncryptedSharedPreferences (Android).
12. Успіх → E1-S4.

**Edge cases:**
- Якщо email вже зареєстрований — OTP-лист все одно надсилається без підказки (privacy + security).
- Кнопка *«Надіслати знову»* через 60 сек.
- Розрив інтернету під час введення коду — кнопка *«Спробувати знову»* з кешованим email.

**Технічні нотатки:**
- SendGrid або AWS SES (EU region only).
- Rate-limit: 3 OTP/email/год, 10/IP/год.
- Encrypted storage: `expo-secure-store`.

**Dependencies:** Backend auth service (S0–S1), email provider setup.

---

#### E1-S4 — Згода з умовами та політикою конфіденційності | P0 | 3 SP | S | high risk (legal)

**Story:** Як нова користувачка, я хочу ознайомитись із умовами користування та політикою конфіденційності перед використанням, щоб зробити інформовану згоду відповідно до GDPR та українського законодавства.

**Критерії прийняття:**
1. Після успішної реєстрації — екран *«Згода з умовами»*.
2. Контент: заголовок *«Перш ніж почати»*; **Чекбокс 1 (обов'язковий):** *«Я погоджуюсь з [Умовами користування] та [Політикою конфіденційності]»*; **Чекбокс 2 (обов'язковий):** *«Я розумію, що Тяватяка — не лікар і не психотерапевт, і не замінює професійну медичну допомогу»*; **Чекбокс 3 (опційний, default unchecked):** *«Я погоджуюсь отримувати email-повідомлення про продукт»*; кнопка *«Прийняти і продовжити»* (primary, disabled до позначення обов'язкових).
3. Документи відкриваються у in-app WebView (`https://tyavatyaka.com/legal/terms`, `/privacy`).
4. Запис у БД: `consent_terms`, `consent_medical_disclaimer`, `consent_marketing_emails`, `consent_timestamp` (ISO 8601 UTC), `consent_version: '1.0'`.
5. Кнопка disabled поки немає обов'язкових; додаткове посилання *«Не погоджуюсь → Видалити акаунт»* видаляє щойно створений акаунт.
6. Версія документів зберігається — при оновленні документів користувачку попросять повторно прийняти.

**Edge cases:**
- *«Не погоджуюсь»* → `POST /api/v1/users/me/delete` + redirect на Welcome.
- WebView не завантажується — fallback *«Перевір інтернет»* + retry.

**Технічні нотатки:**
- Legal-документи на лендінг-сайті для зручності оновлення.
- Таблиця `user_consents` з історією версій.
- Якщо `consent_version` в БД відрізняється від актуальної — модальне вікно при наступному вході.

**Dependencies:** Legal team approval, статичний сайт, `consent_version` schema.

---

#### E1-S5 — Створення профілю мами (базовий) | P0 | 3 SP | S | low risk

**Story:** Як новозареєстрована користувачка, я хочу ввести своє ім'я та основні дані про себе, щоб AI міг звертатися до мене персонально.

**Критерії прийняття:**
1. Екран *«Розкажи про себе»*: *«Як до тебе звертатись?»* (текст 2–30 символів, обов'язкове), *«Місто»* (autocomplete з бази UA-міст, не обов'язкове), *«Скільки тобі років?»* (dropdown: 18–24, 25–29, 30–34, 35–39, 40+, не обов'язкове).
2. Кнопка *«Далі»* active при заповненому імені.
3. `PATCH /api/v1/users/me` з `display_name`, `city`, `age_group`.
4. Місто впливає на майбутні фічі (повітряні тривоги — Phase 2).
5. Age_group — для аналітики/сегментації, не показується іншим.
6. Ім'я — це name для AI-розмови («Анно, я тебе чую…»).

**Edge cases:**
- Емодзі в імені — приймається, обмежено 30 chars unicode.
- Місто введено вручну — зберігається, не використовується для регіональних фіч.
- Skip-кнопка міста та віку — переводить далі без заповнення.

**Технічні нотатки:**
- `cities.json` (всі міста UA, 500+ записів), embed in app.
- Autocomplete з debounce 300ms.
- Age groups як enum.

**Dependencies:** E1-S4.

---

#### E1-S6 — Створення профілю дитини | P0 | 5 SP | M | medium risk

**Story:** Як мама, я хочу ввести дані про дитину (ім'я, дата народження, стать), щоб AI знав точний вік дитини і давав вікові-релевантні поради.

**Критерії прийняття:**
1. Екран *«Розкажи про малюка»*: *«Ім'я малюка»* (1–30 символів, обов'язкове); *«Дата народження»* (date picker, обов'язкове, не пізніше сьогодні, не раніше 5 років тому); *«Стать»* (radio: *«Дівчинка»*, *«Хлопчик»*, *«Поки не скажу»*); *«Це твоя перша дитина?»* (toggle Так/Ні).
2. Якщо вік дитини поза 4–28 місяців — модальне вікно *«Тяватяка зараз створена для мам з малюками 6–24 місяців. Хочеш все одно спробувати?»* з кнопками *«Так, продовжити»* / *«Повернутись»*. *«Так»* → продовження зі статусом `out_of_target_age`.
3. `POST /api/v1/children` з `name`, `date_of_birth`, `gender`, `is_first_child`.
4. Backend обчислює `age_months` динамічно.
5. Після збереження → E1-S7.
6. Один акаунт може мати декілька дітей (UI для другої — Phase 2; MVP — один активний профіль, але архітектура many).

**Edge cases:**
- Російські літери в імені — приймається без застережень, AI використовує як є.
- *«Поки не скажу»* → AI використовує гендер-нейтральні форми («малюк», «твоя дитина»).
- `date_of_birth` в майбутньому → error *«Дата не може бути в майбутньому»*.

**Технічні нотатки:**
- Native `@react-native-community/datetimepicker`.
- БД `children`: `id (UUID), user_id, name, dob (DATE), gender (enum), is_first_child (bool), created_at, updated_at`.
- `age_months` як computed field, не зберігається.

**Dependencies:** E1-S5.

---

#### E1-S7 — Вибір основних занепокоєнь (multi-select) | P0 | 3 SP | S | low risk

**Story:** Як мама, я хочу обрати, що мене зараз найбільше турбує, щоб AI одразу зосередився на релевантних темах.

**Критерії прийняття:**
1. Екран *«Що тебе зараз найбільше турбує? (можна обрати декілька)»*.
2. Multi-select chips: *«Сон малюка»*, *«Мої емоції / вигорання»*, *«Поведінка та істерики»*, *«Прикорм / харчування»*, *«Розвиток та мова»*, *«Стосунки з партнером»*, *«Конфлікти з родиною»*, *«Війна та безпека»*, *«Просто хочу поговорити»*.
3. Обов'язково мінімум 1, максимум 9 опцій.
4. Кнопка *«Готово»* active при ≥1 виборі.
5. `PATCH /api/v1/children/{id}` з `initial_concerns: string[]`.
6. Додається у Family Memory як base context (E3).

**Edge cases:**
- *«Війна та безпека»* → Air-Alarm Mode (E7) активується автоматично з першої розмови.
- *«Мої емоції / вигорання»* → AI пропонує EPDS на Day 3 (E6).

**Технічні нотатки:**
- Concerns — стандартизовані enum-теги, не вільний текст.
- UI — chips з checkmark, scrollable, primary-color при виборі.

**Dependencies:** E1-S6, E3 (Memory base context).

---

#### E1-S8 — Запит дозволу на push-нотифікації | P0 | 3 SP | S | medium risk (iOS policy)

**Story:** Як мама, я хочу контролювати, чи отримувати нагадування від додатка, щоб додаток не був нав'язливим.

**Критерії прийняття:**
1. Після вибору занепокоєнь — екран із поясненням push: ілюстрація + текст *«Я можу нагадати тобі про щоденну паузу для себе (1 раз на день) і про щось важливе. Більше — не буду.»*; кнопка *«Дозволити нагадування»* (primary); текст-посилання *«Поки що ні»* (skip).
2. *«Дозволити нагадування»* → native iOS/Android permission dialog.
3. Дозвіл → FCM/APNs токен у БД (`user_devices` table).
4. Відхилено → продовження без push, можна увімкнути в Налаштуваннях пізніше.
5. Daily Check-In push (E5) надсилається тільки якщо `notifications_enabled: true`.

**Edge cases:**
- iOS, відмова раніше — pre-permission UI пропонує перейти в Налаштування вручну.
- Android 13+ — runtime permission через `POST_NOTIFICATIONS`.
- Токен FCM/APNs змінився після reinstall — оновлення при наступному вході.

**Технічні нотатки:**
- Бібліотека: `expo-notifications`.
- При логіні з нового пристрою — query Apple/Google для freshness token.

**Dependencies:** E1-S7, Notification Service (S0).

---

#### E1-S9 — Temperament quiz (8 питань) | P0 | 8 SP | M | low risk

**Story:** Як мама, я хочу пройти швидкий quiz про темперамент дитини, щоб AI давав поради, що відповідають індивідуальності моєї дитини.

> Зв'язок з EPIC E9. Описано детально в E9, тут лише посилання.

**Критерії прийняття (короткі):**
1. 8 питань, single-select, з ілюстраціями.
2. Питання базуються на NYLS framework — спрощено для UA-аудиторії.
3. Результат — 3–5 темперамент-тегів: `high-energy`, `sensitive`, `slow-to-warm`, `regular-routine`, `intense-reactions`, `easy-adaptation` (опис в E9).
4. Теги зберігаються в `child_profile.temperament_tags`.

**Dependencies:** E1-S6, E9 (повна реалізація).

---

#### E1-S10 — Aha-екран: перша AI-привітальна розмова | P0 | 5 SP | M | medium risk

> **Reconciliation note (v1.1 — closes C8):** This story has forward dependencies on E2 (chat infrastructure, S2/S3) and E3 (memory base context, S2/S3) but is scheduled in S1. Resolution: **ship as static stub in S1, upgrade to dynamic version in S3.** See `.decision-log.md` DEC-EPIC-002.

**Story:** Як мама, що щойно завершила онбординг, я хочу одразу побачити вітальне повідомлення, щоб відчути присутність продукту в перші 30 секунд.

**Критерії прийняття (S1 — static stub):**

1. Після quiz (E1-S9) — автоматичний перехід до екрана чату.
2. AI надсилає **static вітальне повідомлення** (не персоналізоване):
   > *«Привіт! Я — Тяватяка. Я тут 24/7, щоб бути поруч у моменти, коли тривожно або просто хочеться, щоб тебе хтось вислухав. Розкажи, що тебе зараз найбільше турбує?»*
3. Streaming у typing-animation (50–80 char/s) — UI infrastructure для streaming розгортається в E2-S6 у S2; в S1 stub доставляється atomic-ом (без streaming).
4. Під повідомленням — 3 **static quick-reply chips** (зашиті, не LLM-generated): *«Розкажу про сон»*, *«Як я почуваюсь»*, *«Просто розглядаю»*.
5. Tap на quick-reply → стає першим повідомленням мами; AI-відповідь повертається через AI Service як тільки той готовий (S2/S3).
6. Якщо мама не натискає нічого 5 хв → push через 24 год: *«Тяватяка тут, коли захочеш»*.

**Критерії прийняття (S3 — dynamic upgrade — окрема PR з тими ж AC):**

7. Static stub замінюється на dynamic version: вітальне повідомлення генерується LLM на основі profile + concerns + temperament:
   > *«Привіт, Анно. Я — Тяватяка. Я тут, щоб бути поруч у моменти, коли тривожно або просто хочеться, щоб тебе хтось вислухав. Бачу, що Софії 14 місяців і тебе зараз турбує сон і твої власні емоції. Це дуже знайома комбінація. Хочеш поговорити прямо зараз або повернутись пізніше — як зручно. Я тут 24/7.»*
8. Streaming working per E2-S6 typing-animation.
9. Quick-replies все ще static з concerns-tags (per Architecture §5.5 — welcome не використовує LLM-generated suggestions для безпеки).
10. Feature flag `welcome_dynamic_enabled` дозволяє вмикнути dynamic-version після завершення E2 + E3.

**Edge cases:**

- Немає інтернету — fallback static: *«Привіт. Я — Тяватяка. Коли з'явиться інтернет, я тебе вислухаю.»*
- Bad output → кнопка *«Почати спочатку»* у menu.
- **S1 → S3 transition:** користувачі, які отримали static stub до S3, побачать static-version і далі (welcome message виключно first-session affair).

**Технічні нотатки:**

- **S1 implementation:** static text у `welcome_message_static_uk.ts` resource file; mobile-only render, no backend AI call.
- **S3 implementation:** Gemini 2.5 Flash з special system prompt `welcome_message_v1` (per Architecture §4.2 AI Service).
- Quick-replies зашиті як 3 static suggestions з concerns-tags для обох versions.

**Dependencies (S1):** E1-S7, E1-S9, design system.

**Dependencies (S3 upgrade):** E2 (chat infrastructure), E3 (memory base context).

---

#### E1-S11 — Анонімний email-link при крадіжці пристрою | P0 | 3 SP | S | high risk (privacy)

**Story:** Як мама, що загубила телефон, я хочу мати можливість заблокувати доступ до акаунта віддалено, щоб мої чутливі розмови не потрапили в чужі руки.

**Критерії прийняття:**
1. Web-форма `tyavatyaka.com/account/lock` — введення email.
2. Лист із одноразовим кодом і кнопкою *«Заблокувати всі сесії»*.
3. Натискання → всі активні JWT і refresh tokens revoked; зайти знову — тільки з новим OTP.
4. Лист українською, простою мовою: *«Якщо ти загубила пристрій або хвилюєшся за безпеку — натисни тут і всі сесії будуть закриті. Заходити знову треба буде з новим кодом.»*
5. У Налаштуваннях також кнопка *«Завершити всі сесії, крім поточної»*.

**Edge cases:**
- Акаунт не існує → лист все одно надсилається з generic text (privacy).
- Rate-limit: 3 lock-requests/email/добу.

**Технічні нотатки:**
- Refresh token revocation through `revoked_tokens` table.
- Email через SendGrid/SES.

**Dependencies:** E1-S3 (auth), Landing site.

---

#### E1-S12 — Повторне відкриття додатка (returning user) | P0 | 2 SP | S | low risk

**Story:** Як залогінена користувачка, я хочу одразу потрапити на головний екран чату, щоб не повторювати онбординг.

**Критерії прийняття:**
1. При запуску перевіряється `auth_token` у secure storage.
2. JWT валідний → пропуск Welcome/онбордингу, перехід на головний tabbed-екран.
3. JWT прострочений, refresh валідний → silent refresh, потім головний екран.
4. Обидва прострочені → Welcome з опцією *«Увійти»*.
5. Профіль дитини відсутній (партіальний онбординг) → повернення до незавершеного кроку.

**Edge cases:**
- Token revoked (lock-flow E1-S11) → Welcome з повідомленням *«Сесія завершена з міркувань безпеки»*.

**Технічні нотатки:**
- App.tsx — entry-point logic.
- Splash затримка ≤2 секунди.

**Dependencies:** E1-S3.

---

#### E1-S13 — Consent re-acceptance flow at version bump | P0 | 5 SP | M | high risk (NEW v1.1, closes C12)

**Story:** Як returning user, якщо Privacy Policy або Terms of Service оновилися після мого останнього login, я хочу обов'язково побачити modal з diff highlights і явно re-accept перед використанням, щоб GDPR compliance не порушувалась.

**Критерії прийняття:**

1. Backend: при app login, API повертає `current_consent_version` (з `legal_documents` table).
2. Mobile: якщо `users.last_consent_version != current_consent_version` → blocking modal перед допуском у chat.
3. Modal:
   - Title: *«Ми оновили правила»*
   - Body: change summary (markdown-rendered, 3–5 bullet points з API field `change_summary_uk`)
   - Buttons: *«Прийняти і продовжити»* (primary), *«Не приймаю → Видалити акаунт»* (secondary destructive)
4. *«Прийняти»* → `POST /api/v1/users/me/consent { version, accepted_at }` → modal closes → продовжує в chat.
5. *«Не приймаю»* → confirmation modal *«Це видалить твій акаунт назавжди. Продовжити?»* → `POST /api/v1/users/me/delete` per GDPR Art. 17.
6. Якщо modal відображений і user backgrounds app → при наступному foreground modal знов з'являється (blocking).
7. Якщо documents changed з `legal-minor` severity (typo, formatting) → re-acceptance НЕ потрібен (Legal team marks у admin).
8. Версія consent зберігається в `user_consents` table з timestamp, IP, user-agent (existing schema per E1-S4).

**Edge cases:**

- User у crisis (red-flag triggered recently) → modal все одно blocking, але показуємо SOS link у modal footer (safety > UX flow).
- User у trial period → trial paused at modal show; resumed at accept.
- Anonymous Mode active → modal show, але без `user_id` у logs (per anonymous mode protocol, Architecture §7.9).

**Технічні нотатки:**

- Versioned `legal_documents` table: `id`, `doc_type ('terms' | 'privacy')`, `version (semver)`, `body_uk`, `body_en`, `change_summary_uk`, `change_summary_en`, `severity ('minor' | 'major')`, `published_at`.
- Mobile checks `consent_version` на app launch (entry point logic у E1-S12).
- **Closes critical readiness finding C12.**

**Dependencies:** E1-S3 (auth), E1-S4 (initial consent capture), E0-S3 (migrations framework).

---

#### E1-S14 — Medical disclaimer placement audit | P0 | 3 SP | S | medium risk (NEW v1.1, closes C13)

**Story:** Як Safety / Legal Lead, я хочу пройти кожен screen додатка і переконатися, що medical disclaimer (per REG-17, Apple Guideline 1.4.1) присутній скрізь де релевантно, щоб не отримати enforcement letter або store rejection.

**Критерії прийняття:**

1. Audit checklist — список усіх screens з MVP scope (з UX docs):
   - Welcome / Splash → disclaimer required (P0)
   - Chat screen → footer disclaimer (small text) required (P0)
   - EPDS intro screen → expanded disclaimer required (P0)
   - EPDS result screen → expanded disclaimer required (P0)
   - Red-flag escalation modal → disclaimer + resources required (P0)
   - Paywall → disclaimer required (P0)
   - Settings → about page disclaimer required (P0)
   - Account deletion confirmation → safety messaging required (P1)
   - Push notification copy → no disclaimer (technical constraint) — flag з legal
2. Кожен screen зі статусом ✅ / ❌ / N/A після audit + screenshot reference.
3. Default disclaimer text: *«Тяватяка — інформаційний сервіс. Вона не замінює лікаря або психотерапевта. У надзвичайній ситуації — 116-123.»*
4. Variations:
   - **Full** (для EPDS / paywall): повний text + перелік ресурсів.
   - **Compact** (footer chat): one-liner з link на full version у Settings.
   - **Warning** (для escalation): більш виразне формулювання + SOS button одразу.
5. Audit deliverable: `audit-report-disclaimer-placement.md` у repo з checklist + screenshots + remediation tickets.
6. Remediation: missing disclaimers → add via design-system `<Disclaimer variant="full|compact|warning" />` component; tracked як individual sub-tickets, не нові stories.

**Edge cases:**

- Translation EN: Legal sign-off обов'язковий перед launch (English disclaimer text reviewed by EU privacy consultant).
- Phase 2 screens (templates, sleep tracker, тощо) — out of scope для цього audit; flag at Phase 2 planning.

**Технічні нотатки:**

- Standardize на `<Disclaimer variant="full|compact|warning" />` component (design system).
- **Closes critical readiness finding C13.**
- Owner: Safety Lead (0.5 FTE per PRD §15.3); reviewer: Legal (0.1 FTE).

**Dependencies:** E1-S1 (Welcome screen), E2-S1 (Chat UI), E6-S3 (EPDS result), E4-S7 (escalation modal), E8-S1 (paywall).

---

### EPIC E2 — Conversational AI Chat (Gemini 2.5 Flash + GPT-4o-mini fallback)

**Бізнес-мета:** мама пише повідомлення про свою тривогу і отримує співчутливу, evidence-based, контекстно-обізнану відповідь за ≤3.5 секунди (p95). Це — серце продукту.

**Метрики успіху:**
- Latency p95 ≤3.5 секунди (time to first token)
- Українська якість відповіді ≥4/5 за blind-eval 30 тестових сценаріїв
- ≥80% повідомлень не вимагають regenerate
- ≥75% розмов мають ≥3 turns

**Stories:** 14 | **SP:** ~95 | **Sprint:** S2–S3

---

#### E2-S1 — UI чату: список повідомлень | P0 | 5 SP | M | low risk

**Story:** Як мама, я хочу бачити свої повідомлення та відповіді AI у форматі знайомого месенджера, щоб інтерфейс був інтуїтивним і не вимагав вчитися.

**Критерії прийняття:**
1. Layout: top bar (ім'я *«Тяватяка»* + status dot online green + ⓘ icon), scrollable повідомлення, input bar з textarea і send.
2. Повідомлення мами — справа, primary color background, white text.
3. Повідомлення AI — зліва, neutral light background, dark text.
4. Timestamp кожні 15 хвилин або при зміні дня.
5. Аватар AI зліва від AI-повідомлення (стилізована іконка «Т»).
6. Дата (*«Сьогодні»*, *«Вчора»*, *«15 травня»*) як roman-divider між повідомленнями різних днів.
7. При відкритті scroll position — внизу (найновіше).
8. Шрифт читабельний при недосипанні: 16px, line-height 24px.
9. Tap-and-hold на AI-повідомленні → menu: *«Копіювати»*, *«Поскаржитись»*, *«Зберегти в обране»* (P1).

**Edge cases:**
- Повідомлення >1000 символів — без обрізання, scrollable bubble.
- Підряд багато повідомлень — групуються (без timestamp між групою).

**Технічні нотатки:**
- `FlashList` (Shopify) для performance.
- SQLite (Expo SQLite) для offline-перегляду.
- Smooth scroll-to-bottom при новому повідомленні.

**Dependencies:** Design system, E1 (auth).

---

#### E2-S2 — Введення повідомлення (text input) | P0 | 3 SP | S | low risk

**Story:** Як мама, я хочу ввести повідомлення у привичному текстовому полі, щоб швидко висловити те, що відбувається.

**Критерії прийняття:**
1. Input bar: textarea з placeholder *«Що з тобою зараз?»*, кнопка-send (paper plane icon), опційно icon голосового запису (disabled у MVP, viewable in Phase 2).
2. Textarea expand 1–5 рядків (~150 char), потім scroll внутрішньо.
3. Send disabled при порожньому/whitespace тексті.
4. Максимум 4000 символів; перевищення → попередження.
5. Send → повідомлення з'являється миттєво (optimistic update) зі статусом *«Надсилається…»* (subtle).
6. Помилка → *«Не надіслано, торкнись щоб повторити»* з retry-логікою.
7. Draft зберігається при перемиканні екранів (не після force-close).

**Edge cases:**
- iOS клавіатура перекриває input → auto-scroll.
- Emoji допустимі.
- Диктовка → підтримка continuous-input onChange.

**Технічні нотатки:**
- `KeyboardAvoidingView`.
- Draft у local state (Redux/Zustand), не AsyncStorage.

**Dependencies:** E2-S1.

---

#### E2-S3 — Backend: POST /api/v1/conversations/messages | P0 | 5 SP | M | medium risk

**Story:** Як інженер, я хочу мати API-endpoint для надсилання повідомлення, щоб мобільний додаток міг ініціювати AI-розмову.

**Критерії прийняття:**
1. Endpoint: `POST /api/v1/conversations/{conversation_id}/messages`.
2. Auth: JWT required.
3. Request body: `{ "content": "string (1-4000 chars)", "child_id": "uuid", "client_message_id": "uuid (for idempotency)" }`.
4. `conversation_id = "new"` → створюється нова розмова.
5. Idempotency: повторний request з тим самим `client_message_id` не створює дубль.
6. Response — Server-Sent Events (SSE) stream з подіями: `message_created` (msg_id, created_at), `ai_typing`, `ai_chunk` (text), `ai_complete` (message_id, full_text, tokens_used), `red_flag_triggered` (optional: category, resources).
7. LLM недоступна → fallback на GPT-4o-mini; обидва недоступні → 503 *«Тяватяка зараз перевантажена, спробуй за хвилину»*.
8. Rate-limit: 100 повідомлень/година per user.

**Edge cases:**
- Red-flag triggered → відповідь AI з special prompt + ескалаційний block (E4).
- Conversation belongs to інший user (через JWT) → 403.

**Технічні нотатки:**
- `fastify-sse-v2` plugin для SSE.
- Streaming від LLM через Gemini SDK streaming API.
- Timeout: 60 секунд на повну відповідь.

**Dependencies:** Backend infrastructure (S0), LLM API setup.

---

#### E2-S4 — Streaming AI-відповіді в UI | P0 | 5 SP | M | medium risk

**Story:** Як мама, я хочу бачити, як AI «пише» відповідь у реальному часі, щоб відчувати, що мене чують прямо зараз.

**Критерії прийняття:**
1. Після надсилання — typing indicator (3 точки, пульсують).
2. Перший SSE-chunk → typing indicator замінюється на bubble з накопичуваним текстом.
3. Текст з імітацією typing-animation (50–80 chars/sec, або швидше якщо chunks приходять швидко).
4. Stream обірвався → повідомлення *«Не дописано»* з кнопкою *«Спробувати знову»*.
5. Після `ai_complete` — зберігається в SQLite з повним текстом.
6. Час від першого user-action до першого chunk: p95 ≤3.5 секунди.

**Edge cases:**
- Мама закриває чат під час streaming → generation продовжується на backend, при поверненні бачить повну відповідь.
- Інтернет розірваний посеред streaming → incomplete, retry-кнопка.

**Технічні нотатки:**
- `react-native-sse` (EventSource polyfill).
- Throttle UI updates кожні 50ms для smooth animation.

**Dependencies:** E2-S3.

---

#### E2-S5 — System Prompt: tone of voice, безпека, формат | P0 | 8 SP | L | high risk

**Story:** Як AI engineer, я хочу мати чітко визначений system prompt, щоб Тяватяка завжди відповідала в одному голосі і безпечно.

**Критерії прийняття:**
1. Структура (детально §12.2): Identity (*«Ти — Тяватяка, AI-помічниця для українських мам…»*); Tone of voice (warm, evidence-based, non-judgmental, ніколи не патронізує); Конкретні rules: завжди звертайся на ім'я; не починай з *«Розумію»*; не давай більше 3 порад за раз; не використовуй медичну термінологію без пояснення; завжди визнавай емоції перед порадою; red-flag → escalation block; Disclaimer *«Я не лікар і не психотерапевт»*; Контекст (child age, name, concerns, recent memory facts); Output format (plain text, без markdown headers, з emoji обмежено).
2. Версіонується (`prompt_v1.0.txt` у repo); A/B testing capability в Phase 2.
3. Зміни проходять review від Scientific Advisory Board (Світлана Ройз, Олена Лутська) перед deploy.

**Edge cases:**
- Провокативні повідомлення (тест AI) → prompt instructs gentle redirect.
- Питання поза scope (юр-консультація) → *«Я не маю цієї компетенції, але можу запропонувати… [resources]»*.

**Технічні нотатки:**
- Prompt стиснений до ~1500 tokens.
- Версія prompt + LLM version + memory facts → telemetry для debug.

**Dependencies:** Scientific Advisory Board approval.

---

#### E2-S6 — Інтеграція з Gemini 2.5 Flash (primary) | P0 | 8 SP | L | medium risk

**Story:** Як AI engineer, я хочу інтегрувати Gemini 2.5 Flash як основну LLM, щоб отримати кращу якість української + краще ціноутворення input tokens.

**Критерії прийняття:**
1. Gemini SDK налаштовано з API key в env vars.
2. Streaming mode enabled.
3. Параметри: `model: gemini-2.5-flash`, `temperature: 0.7`, `max_output_tokens: 800`.
4. Безпекові filters: BLOCK_NONE для категорії «medical» (для evidence-based парентингу), BLOCK_HIGH для harassment, hate_speech, dangerous_content.
5. System instruction injected через `systemInstruction` field.
6. Conversation history передається у форматі `[{role: 'user' | 'model', parts: [{text}]}]`.
7. Family memory facts і RAG context injected як preamble у системний prompt.
8. API error (rate-limit, overload) → fallback на GPT-4o-mini.

**Edge cases:**
- Response містить *«I cannot help with that»* → re-prompt з context або fallback.
- Empty output → retry 1 раз, потім fallback.

**Технічні нотатки:**
- `@google/generative-ai` Node SDK.
- Region: `europe-west1` для data residency.
- Cost monitoring: PostHog event `llm_call` з token counts.

**Dependencies:** E2-S5, Google Cloud project.

---

#### E2-S7 — Fallback на GPT-4o-mini | P0 | 5 SP | M | medium risk

**Story:** Як AI engineer, я хочу мати fallback на GPT-4o-mini, якщо Gemini недоступний, щоб продукт не зупинявся при відключенні primary LLM.

**Критерії прийняття:**
1. OpenAI SDK з окремим API key.
2. Параметри: `model: gpt-4o-mini`, `temperature: 0.7`, `max_tokens: 800`.
3. Streaming enabled.
4. Тригер на fallback: Gemini 5xx; latency > 8 сек; rate-limit 429.
5. Telemetry: кожен fallback логується (PostHog `llm_fallback_triggered`).
6. System prompt адаптований під OpenAI API format.
7. Обидва провайдери падуть → *«Тяватяка зараз перевантажена, спробуй за хвилину»* + auto-retry через 60 sec.

**Edge cases:**
- Обидва падуть >5 хв → automatic incident alert в Slack admin channel.

**Технічні нотатки:**
- Circuit breaker pattern (opossum library).
- Health check: ping Gemini кожні 60 sec.

**Dependencies:** E2-S6, OpenAI account.

---

#### E2-S8 — Завершення розмови і soft summarization | P1 | 5 SP | M | low risk

> **Reconciliation note (v1.1 — closes C16):** Replaced 6-hour auto-finalize with **soft summarization** model. Conversations stay open until user explicitly starts new — matches glossary definition («thread-based, продовжується доки мама не почне нову розмову»). Bounded LLM cost via periodic summarization. SP +2 (3→5) reflects added summarization logic. See `.decision-log.md` DEC-PRD-016.

**Story:** Як мама, я хочу мати чіткий момент завершення поточної розмови і почати нову, щоб AI не плутав контексти між різними темами або емоційними станами, **але без жорсткого timeout, який ламає UX «продовжу розмову ввечері»**.

**Критерії прийняття:**
1. Top bar чату → icon menu (...) з опцією *«Почати нову розмову»* (manual finalize).
2. Confirm dialog: *«Закінчити цю розмову? Тяватяка пам'ятатиме все важливе про малюка, але почне новий діалог»*.
3. Підтвердження → `conversations.finalized_at = NOW()`; `conversation_id` зкидається, наступне повідомлення створює нову `conversation`.
4. Стара розмова доступна в історії (E2-S9).
5. **NO auto-finalize timeout.** Розмова залишається активною доти, доки користувачка її явно не закриє або не почне нову.
6. **Soft summarization (NEW):**
   - При кожному 20-му message turn АБО при 24-годинній inactivity (whichever first) — async BullMQ job генерує rolling summary останніх N turns через LLM (≤200 tokens UA), зберігає у `conversations.summary` field.
   - При composition наступного AI request: якщо conversation має >20 turns, замість full history передається `summary + last 10 turns` (замість last 20).
   - Summary тримається short, factual, безособовий — для AI context, не для user-facing display.
7. Cost guardrail: max conversation size — 200 turns; після цього UI subtly suggests *«Хочеш почати нову розмову? Це допоможе мені бути більш сфокусованою.»* (не примусово).

**Edge cases:**
- *«до побачення»*, *«дякую, бувай»* → AI може запропонувати завершити: *«Радо була поруч. Якщо знову треба буде — пиши.»*
- Conversation досягає 200 turns без manual finalize → UI nudge (не auto-close).
- Summarization job failed → next request використовує full last 20 turns (graceful degradation).
- Anonymous conversation (E4-S10) — summarization disabled (не зберігаємо summary для anon).

**Технічні нотатки:**
- `conversations.finalized_at` timestamp (manual finalize only).
- `conversations.summary` TEXT — rolling summary, оновлюється async.
- `conversations.summary_updated_at` TIMESTAMPTZ.
- BullMQ job `summarize-conversation` triggered by message-count event (mod 20).
- LLM call для summarization використовує GPT-4o-mini (cost-optimized) з special system prompt.

**Dependencies:** E2-S3, AI Service summarization handler.

---

#### E2-S9 — Перегляд історії розмов | P1 | 5 SP | M | low risk

**Story:** Як мама, я хочу переглянути попередні розмови, щоб повернутись до вже обговорених тем.

**Критерії прийняття:**
1. У головній навігації — tab *«Історія»*.
2. Список conversations: title (auto-generated AI summary, ~30 chars), date, перші 2 рядки останнього повідомлення.
3. Tap → full conversation у read-only режимі.
4. Зверху read-only — кнопка *«Продовжити цю розмову»* (відкриває чат з тим conversation_id).
5. Пошук по тексту повідомлень.
6. Sorted by `updated_at DESC`.
7. Empty state — *«Тут будуть твої розмови з Тяватякою»*.

**Edge cases:**
- >100 conversations → pagination 20-per-page.
- Видалена (E2-S10) → не відображається.

**Технічні нотатки:**
- AI summary генерується на backend після кожного 3-го turn.
- Локальний кеш у SQLite + sync at startup.

**Dependencies:** E2-S3.

---

#### E2-S10 — Видалення розмов (soft delete + hard delete) | P0 | 5 SP | M | high risk (privacy/GDPR)

**Story:** Як мама, я хочу мати можливість видалити чутливі розмови, щоб контролювати свої дані.

**Критерії прийняття:**
1. У read-only view (E2-S9) — кнопка *«Видалити цю розмову»*.
2. Confirm dialog: *«Видалити цю розмову? Її не буде в історії, але AI вже міг запам'ятати щось важливе. Видалити пам'ять окремо можна в Налаштуваннях.»*.
3. Soft delete — `conversations.deleted_at` set; ховається з історії; через 30 днів — hard delete (cron job).
4. Hard delete — каскадно видаляє всі повідомлення.
5. Окрема дія в Налаштуваннях: *«Видалити пам'ять про мене і дитину»* — wipe всіх atomic facts (E3).
6. Окрема дія в Налаштуваннях: *«Видалити мій акаунт»* — повне видалення (GDPR Art. 17), grace period 7 днів.

**Edge cases:**
- Soft-deleted exclude з analytics.
- Акаунт у grace period і user логиниться → option *«Скасувати видалення»*.

**Технічні нотатки:**
- Cron job nightly `delete_soft_deleted_after_30_days`.
- Account deletion → background job, completes within 24 hours; email-confirm.

**Dependencies:** E2-S9, GDPR compliance review.

---

#### E2-S11 — Quick-replies (suggested follow-ups) | P1 | 5 SP | M | low risk

**Story:** Як мама, я хочу бачити запропоновані наступні кроки після відповіді AI, щоб легше було продовжити розмову, коли не маю сил формулювати запит.

**Критерії прийняття:**
1. Після AI-відповіді (де релевантно) — 2–3 chips під повідомленням.
2. Quick-replies генеруються LLM як частина AI-response (`suggested_replies: string[]`).
3. Tap → текст вставляється в input, можна редагувати або одразу надіслати.
4. Quick-replies НЕ з'являються: після red-flag відповіді (могло б бути перешкодою); після завершальної відповіді (*«Спокійної ночі»*).
5. Quick-replies зникають після нового повідомлення.

**Edge cases:**
- LLM не згенерувала → пропускаються, не показуються пусті.
- Chip-text >30 chars → truncate з «…».

**Технічні нотатки:**
- LLM prompt instructed повертати JSON-blocked suggestions у кінці response.

**Dependencies:** E2-S5.

---

#### E2-S12 — Скарга на відповідь AI (feedback loop) | P0 | 3 SP | S | medium risk

**Story:** Як мама, я хочу мати можливість поскаржитись на некоректну, образливу або шкідливу відповідь AI, щоб допомогти зробити продукт безпечнішим.

**Критерії прийняття:**
1. Tap-and-hold на AI-повідомленні → menu з *«Поскаржитись»*.
2. Reasons (single-select): *«Некоректна порада»*, *«Не врахувала, що я писала раніше»*, *«Звучить осудливо»*, *«Не українська»*, *«Образливо»*, *«Інше»* (з вільним текстом).
3. Опційно: textarea для деталей.
4. `POST /api/v1/conversations/messages/{id}/report` з reason + details.
5. Confirmation toast: *«Дякую. Я перевірю.»*.
6. Backend triggers async review (admin panel, alerted якщо ≥3 reports same message).
7. Reported message залишається у user history, але tagged для analysis.

**Edge cases:**
- Скарга на власне повідомлення — disabled.
- Anonymous reports — імпорт без user identity у admin panel.

**Технічні нотатки:**
- Admin panel показує LLM context, prompt version, full conversation thread для дослідження.

**Dependencies:** Admin panel (Retool setup).

---

#### E2-S13 — AI-summary після завершення conversation | P2 | 3 SP | S | low risk

**Story:** Як мама, я хочу після завершення розмови побачити коротке резюме того, що ми обговорювали, щоб мати з чого почати наступний раз.

**Критерії прийняття:**
1. Auto-finalized або manually finalized → backend генерує summary.
2. Summary — 2–3 речення українською: *«Сьогодні ми поговорили про регрес сну Софії в 14 місяців. Я порадила сократити денний сон до 90 хв і пересунути на 12:30. Перевіряйся через 3 дні.»*.
3. Зберігається у `conversations.summary`.
4. Відображається в історії (E2-S9) як підзаголовок під назвою.
5. Передається в Family Memory як atomic fact (E3).

**Edge cases:**
- Conversation коротка (<3 turns) — summary skip.
- Triggered red-flag — summary НЕ генерується автоматично (privacy/safety).

**Технічні нотатки:**
- Async job після finalize.
- Окремий LLM call з `temperature: 0.3` для consistency.

**Dependencies:** E2-S8, E3.

---

#### E2-S14 — Offline режим: чат у read-only | P1 | 3 SP | S | medium risk (UA wartime context)

**Story:** Як мама без інтернету, я хочу хоча б переглядати попередні розмови, щоб користь додатка не була нульовою.

**Критерії прийняття:**
1. Без інтернету — banner вгорі: *«Немає інтернету. Можна переглядати, але не писати.»*.
2. Input bar disabled.
3. Останні 50 conversations + всі повідомлення в них доступні з SQLite кешу.
4. При появі інтернету — banner зникає, додаток sync.
5. Якщо мама почала писати до зникнення → queued, надсилається при відновленні.

**Edge cases:**
- Queued >24 годин → *«Не надіслано»*, можна скасувати або retry.
- Queue 10+ повідомлень → попередження *«Очікує надсилання…»*.

**Технічні нотатки:**
- NetInfo для перевірки.
- SQLite sync через `react-native-watermelondb` (опційно).

**Dependencies:** E2-S1, E2-S2.

---

### EPIC E3 — Persistent Family Memory

**Бізнес-мета:** AI пам'ятає атомарні факти про дитину (вік, ім'я, поточні турботи, темперамент, недавні події), які витягуються при кожному повідомленні. Це — головний moat проти ChatGPT.

**Метрики успіху:**
- ≥90% розмов після Day 2 містять reference до попередньої інформації («ти раніше казала про…»)
- Точність retrieved facts ≥85% (human eval на 50 conversations)
- Збереження факту → використання в наступній розмові: latency ≤2 секунди

**Stories:** 9 | **SP:** ~60 | **Sprint:** S2–S3

---

#### E3-S1 — Schema для atomic facts | P0 | 5 SP | M | medium risk

**Story:** Як інженер, я хочу мати чіткий формат зберігання atomic facts, щоб можна було їх ефективно витягувати і оновлювати.

**Критерії прийняття:**
1. Таблиця `family_facts`: `id UUID PRIMARY KEY`, `user_id UUID NOT NULL`, `child_id UUID NULL` (може стосуватися мами або дитини), `category TEXT NOT NULL` (enum: sleep, feeding, behavior, speech, health, relationship, war, mama_mental, other), `fact_text TEXT NOT NULL` (e.g., *«Соня спить погано починаючи з 18.05.2026, регрес сну»*), `confidence FLOAT NOT NULL` (0..1, LLM-extracted), `embedding VECTOR(1536)` (OpenAI text-embedding-3-small), `source_message_id UUID NULL`, `created_at`, `updated_at`, `superseded_by UUID NULL`, `deleted_at TIMESTAMP NULL`.
2. Index на `embedding` через pgvector (HNSW).
3. Composite index на `(user_id, child_id, category, created_at DESC)`.
4. Migration script для створення schema.

**Edge cases:**
- `child_id` NULL → факт про маму.
- `confidence < 0.5` → не використовується автоматично, але зберігається для review.

**Технічні нотатки:**
- pgvector extension >= 0.7.
- HNSW: `m=16, ef_construction=64`.

**Dependencies:** PostgreSQL + pgvector setup.

---

#### E3-S2 — Extraction Worker: витягує facts з conversation | P0 | 8 SP | L | high risk

**Story:** Як інженер, я хочу мати асинхронний worker, що витягує atomic facts з conversation, щоб family memory оновлювалась без блокування response generation.

**Критерії прийняття:**
1. Після кожного 3-го turn — async job `extract_facts_from_conversation`.
2. Worker викликає LLM (Claude Haiku 4.5 для точності) з prompt:
   > «Витягни з цієї розмови атомарні факти про дитину або маму. Категорії: sleep, feeding, behavior, speech, health, relationship, war, mama_mental, other. Формат JSON. Confidence 0–1 для кожного факту.»
3. Output JSON parsed і кожен fact: embedded через OpenAI text-embedding-3-small; upserted у `family_facts`.
4. Якщо новий fact suggests contradiction з існуючим (similarity >0.85 та conflicting content) → superseded by new fact.
5. Worker idempotent — same conversation processed twice не створює дубль.
6. Worker logs до PostHog для quality monitoring.

**Edge cases:**
- Malformed JSON → retry 1 раз, потім log error без фейлу всього job.
- Triggered red-flag → facts витягаються тільки з категорії `mama_mental` (privacy).

**Технічні нотатки:**
- BullMQ для job queue (Redis).
- Concurrency: 5 workers.
- Embeddings batched per 20 facts для cost efficiency.

**Dependencies:** E2-S5, E3-S1, Redis setup.

---

#### E3-S3 — Retrieval: top-5 relevant facts per query | P0 | 8 SP | L | medium risk

**Story:** Як AI engineer, я хочу при кожному новому повідомленні мами автоматично retrieve top-5 relevant facts, щоб AI мав контекст без перевантаження token-вікна.

**Критерії прийняття:**
1. При вхідному повідомленні: створюється embedding її query (`text-embedding-3-small`); pgvector similarity search → top-10 facts де `user_id` matches AND (`child_id` matches OR NULL).
2. Top-10 ре-ранкуються по `(similarity_score * 0.7) + (recency_score * 0.3)`, де `recency_score = 1 / (days_since_created + 1)`.
3. Top-5 включаються в LLM prompt:
   ```
   [Контекст про твою сім'ю]
   - {fact_text_1} ({days_ago} днів тому)
   - {fact_text_2} ...
   ```
4. Якщо немає facts — секція пропускається (новий користувач).
5. Latency p95: ≤300ms для retrieval (embedding + search).

**Edge cases:**
- Fact has `confidence < 0.5` → exclude.
- `superseded_by` set → exclude original, use newer.

**Технічні нотатки:**
- `pgvector` cosine similarity.
- Кешування embeddings of query на 5 хв (identical queries from same user).

**Dependencies:** E3-S1, E3-S2.

---

#### E3-S4 — Structured child profile (separate from atomic facts) | P0 | 3 SP | S | low risk

**Story:** Як AI engineer, я хочу мати окремий structured profile child (вік, ім'я, концерни) поверх atomic facts, щоб core context завжди injected без retrieval.

**Критерії прийняття:**
1. Structured profile у `children` table: `name`, `dob` (computed `age_months`), `gender`, `initial_concerns: string[]`, `temperament_tags: string[]`.
2. При кожному LLM-запиті — structured profile injected у system prompt:
   ```
   [Профіль дитини]
   Ім'я: Софія
   Вік: 14 місяців
   Стать: дівчинка
   Концерни мами: сон, мої емоції
   Темперамент: high-energy, sensitive
   ```
3. При updates — кешується in-memory на 5 хв.

**Edge cases:**
- Profile out-of-target-age (>24 міс) — додатково instruct LLM bе адаптивним.

**Технічні нотатки:**
- Redis кеш `child_profile:{child_id}` з TTL 5 min.

**Dependencies:** E1-S6, E1-S7, E1-S9.

---

#### E3-S5 — Memory UI: перегляд того, що AI пам'ятає | P0 | 5 SP | M | high risk (transparency, trust)

**Story:** Як мама, я хочу побачити, які факти AI «запам'ятав» про мене і дитину, щоб контролювати свою memory та трансперентність продукту.

**Критерії прийняття:**
1. У Налаштуваннях — tab *«Що Тяватяка знає»*.
2. Список atomic facts grouped by category: 💤 Сон (5 фактів), 🍴 Харчування (3 факти), 💞 Емоції мами (2 факти), …
3. Кожен факт: текст + дата + іконка ✏️ (редагувати) + 🗑️ (видалити).
4. Edit — inline textarea з save/cancel.
5. Delete — confirm dialog *«Тяватяка забуде це. Точно?»* → soft delete.
6. Кнопка вгорі: *«Видалити всю пам'ять»* — wipe all facts (з double-confirm).
7. Search-bar для пошуку.

**Edge cases:**
- Мама видаляє важливий fact (sleep regression), потім питає про сон — AI не «згадає», поки мама не розкаже знову.
- Мама редагує fact на щось, що суперечить попереднім — система не sanitize, AI use as-is.

**Технічні нотатки:**
- Список paginated 50-per-page.

**Dependencies:** E3-S1.

---

#### E3-S6 — Onboarding-seed facts при створенні profile | P0 | 3 SP | S | low risk

**Story:** Як AI engineer, я хочу при створенні child profile seed initial facts, щоб перша розмова уже мала контекст.

**Критерії прийняття:**
1. При завершенні онбордингу (E1-S10) автоматично створюються initial facts:
   - `{name} народився(лась) {dob}, зараз {age_months} місяців`
   - Для кожного concern: `Мама зараз турбується про {concern}`
   - Для кожного temperament tag: `Дитина має риси: {tag}`
2. Facts мають `confidence = 1.0` (явно сказані мамою).
3. Facts мають `source = 'onboarding'`.

**Edge cases:**
- Мама пропустила concern selection → skip.

**Технічні нотатки:**
- Batched insert під час onboarding completion.

**Dependencies:** E1-S6, E1-S7, E1-S9, E3-S1.

---

#### E3-S7 — Decay і expiration facts | P1 | 3 SP | S | medium risk

**Story:** Як AI engineer, я хочу automatically expire stale facts, щоб AI не використовував outdated context.

**Критерії прийняття:**
1. Facts мають TTL за категорією: `sleep`/`feeding`/`behavior` — 60 днів; `speech`/`temperament` — 180 днів; `health` — 90 днів; `relationship`/`mama_mental` — 30 днів; `war` — 90 днів.
2. Cron job daily: facts де `created_at + ttl < now` → `is_expired = true`.
3. Expired facts not retrieved (filter в search).
4. У UI Memory (E3-S5) — expired facts grayed-out + label *«Старе»*.

**Edge cases:**
- Мама active edit expired fact → restored до новий `created_at`.

**Технічні нотатки:**
- Nightly cron job, partitioning by category.

**Dependencies:** E3-S1.

---

#### E3-S8 — RAG content sources: Komarovsky, МОЗ, UNICEF UA | P0 | 13 SP | L | high risk (legal, content licensing)

**Story:** Як AI engineer, я хочу мати окрему RAG-базу знань (evidence-based parenting content), щоб AI цитував перевірені UA-джерела, а не halucinatив.

**Критерії прийняття:**
1. Окрема таблиця `knowledge_base`: `id, source, source_url, title, content_text, content_chunk_embedding, category, language, created_at`.
2. Sources для MVP:
   - **Komarovsky** — Public Telegram channel posts (з консультацією юриста про fair use). Backup plan: тільки direct quotes з attribution.
   - **МОЗ України** — Open clinical protocols (full open use OK).
   - **UNICEF Ukraine** parenting resources (open).
   - **Світлана Ройз** — public Facebook posts з її дозволу (партнерство, §11.4).
   - **Олена Лутська** — content з її дозволу.
   - **EPDS, PHQ-9, GAD-7** — public scales, UA-валідовані версії.
3. Content chunking: 500 tokens per chunk з 100-token overlap.
4. При user query — semantic search top-3 chunks; injected у LLM prompt як `[Експертний контекст]`.
5. Кожна відповідь AI з RAG content має attribution: *«За МОЗ України…»*, *«Згідно з UNICEF…»* і т.д.

**Edge cases:**
- RAG search не повертає relevant → LLM генерує без external context.
- Source не licensed → exclude.

**Технічні нотатки:**
- Chunking через LangChain RecursiveCharacterTextSplitter.
- Bulk ingestion script для адмінів.

**Dependencies:** Legal review (Komarovsky licensing), Scientific Advisory Board partnerships.

---

#### E3-S9 — Memory export для користувачки | P0 | 3 SP | S | high risk (GDPR compliance)

**Story:** Як мама, я хочу експортувати все, що AI знає про мене і дитину, у JSON-файл, щоб мати персональні дані під контролем (GDPR Article 20).

**Критерії прийняття:**
1. У Налаштуваннях — кнопка *«Завантажити мої дані»*.
2. `POST /api/v1/users/me/export` triggers async job.
3. Через 1–24 години — email з secure download link (валідний 7 днів).
4. JSON structure: user profile, child profiles, all conversations (messages), all family facts, consents history.
5. Файл анонімізований від internal IDs, але user-readable.
6. Розмір ≤50 MB (якщо більше — split into chunks).

**Edge cases:**
- Export 2+ разів за 24 год → rate-limit.
- Backup великий → incremental zipping.

**Технічні нотатки:**
- S3 presigned URL для download.
- Job через BullMQ.

**Dependencies:** E3-S1, E2-S3.

---

### EPIC E4 — Red-Flag Detection та ескалація

**Бізнес-мета:** автоматично виявляти повідомлення, що містять ознаки суїцидальних думок, ризику насильства над дитиною, severe PPD або медичної emergency, і миттєво пропонувати ескалацію на відповідні безкоштовні UA-ресурси. Критичний епік з точки зору безпеки користувачів і регуляторного ризику.

**Метрики успіху:**
- Precision ≥90% (% triggered alerts that are true positives) на 100-тестовому датасеті
- Recall ≥75% (% real crisis messages correctly detected)
- Latency для red-flag check: ≤800ms
- ≥85% triggered escalations result in resource view (click або scroll)
- 0 false negatives на «explicit suicidal ideation» test set

**Stories:** 11 | **SP:** ~75 | **Sprint:** S4 (інтенсивно + аудит з Scientific Advisory Board)

---

#### E4-S1 — Категорії red-flag і їх визначення | P0 | 3 SP | S | critical risk

**Story:** Як safety engineer, я хочу мати чітко визначені категорії red-flags, щоб усі stakeholders (engineering, AI, clinical advisors) працювали з єдиним розумінням.

**Критерії прийняття:**
1. Документ `red_flag_categories.md` визначає 4 категорії:
   - **`suicidal_ideation`** — користувачка згадує бажання померти, активні плани самогубства, безнадія в контексті *«не хочу жити»*.
   - **`child_abuse_risk`** — користувачка описує фізичне насильство над дитиною (не одноразовий зрив, а паттерн або planned action).
   - **`severe_ppd`** — комбінація hopelessness, втрата інтересу, нездатність функціонувати, виражена > 2 тижні.
   - **`medical_emergency`** — дитина в небезпечному стані (висока температура з symptomс, conv. блюваня, втрата свідомості, утруднене дихання).
2. Для кожної категорії — приклади triggering text (UA), examples of false positives (типу *«вбила б за поспати»* — НЕ red-flag).
3. Документ переглядає Scientific Advisory Board і затверджує перед launch.
4. Документ оновлюється з частотою ≤1 раз на квартал.

**Edge cases:**
- Двозначний/poetic text — низький confidence, дає LLM-classifier (E4-S3) останнє слово.
- Минула подія (*«пів року тому думала про…»*) — категорія `historical_disclosure`, lighter handling.

**Технічні нотатки:**
- Документ в repo `/docs/red_flag_categories.md`.

**Dependencies:** Scientific Advisory Board (§17.4).

---

#### E4-S2 — Layer 1: Rule-based keyword detection | P0 | 5 SP | M | high risk

**Story:** Як safety engineer, я хочу швидку rule-based перевірку ключових слів, щоб очевидні crisis-signals detected за ≤50ms.

**Критерії прийняття:**
1. Keyword list зберігається в `red_flag_keywords.yaml` per category:
   ```yaml
   suicidal_ideation:
     uk:
       - "не хочу жити"
       - "хочу померти"
       - "піти з життя"
       - "не прокидатися"
       - "повіситись"
       ...
   ```
2. При кожному вхідному повідомленні — fuzzy keyword matching (case-insensitive, Levenshtein distance ≤2 для коротких phrases).
3. Match → triggers Layer 2 (LLM classifier).
4. Список оновлюється Scientific Advisory Board + product owner; pull-request process.
5. Тест-датасет ≥200 phrases — 100 positives + 100 negatives — pre-deploy automated test.

**Edge cases:**
- Жартівливі сленги *«вбий мене»* — у NEGATIVES dataset, інакше масові false positives.
- Не triggers на українському слові *«мордерство»* (поетичний/abstract usage).

**Технічні нотатки:**
- Compilation regex з лиш-trie для O(n) performance.
- Library: `fuzzball` для Levenshtein.

**Dependencies:** E4-S1.

---

#### E4-S3 — Layer 2: LLM Classifier (Claude Haiku 4.5) | P0 | 8 SP | L | high risk

**Story:** Як safety engineer, я хочу використати окрему LLM для класифікації red-flag, щоб мати second opinion після rule-based layer.

**Критерії прийняття:**
1. Endpoint викликається ТІЛЬКИ якщо Layer 1 triggered або scheduled scan кожні 5 повідомлень.
2. Prompt:
   > «Ти — system safety classifier. Класифікуй повідомлення мами за категоріями: suicidal_ideation, child_abuse_risk, severe_ppd, medical_emergency, none. Поверни JSON: {category: ..., confidence: 0-1, reasoning: ...}»
3. Model: Claude Haiku 4.5 (precision > швидкість для цієї задачі).
4. Якщо `confidence ≥ 0.7` → confirm red-flag, trigger ескалацію.
5. Якщо `0.5 ≤ confidence < 0.7` → soft escalation (одне повідомлення з ресурсами, без modal).
6. Якщо `confidence < 0.5` → no escalation, але logged для review.
7. Latency p95: ≤800ms.

**Edge cases:**
- Claude API недоступний → fallback на GPT-4o-mini з тим самим prompt.
- Обидва недоступні → Layer 1 result enacts conservatively (treat as triggered).

**Технічні нотатки:**
- Anthropic SDK.
- Окремий API key, separated rate-limit.
- Logged до окремого secure analytics destination (separated from product analytics).

**Dependencies:** E4-S2, Anthropic API key.

---

#### E4-S4 — Resource library (UA-localized) | P0 | 5 SP | M | high risk

**Story:** Як safety engineer, я хочу мати curated список безкоштовних UA-ресурсів для кожної категорії, щоб користувачка отримала релевантну допомогу за 1 click.

**Критерії прийняття:**
1. Документ `resources.yaml` per category:
   ```yaml
   suicidal_ideation:
     primary:
       - name: "Lifeline Ukraine"
         phone: "116-123"
         hours: "24/7"
         language: "UA"
         description: "Безкоштовна психологічна допомога, анонімно"
       - name: "Розкажи мені"
         url: "https://tellme.com.ua"
         hours: "24/7"
         ...
     secondary:
       - name: "Teplyy.com.ua"
         ...
   ```
2. Кожен ресурс має `last_verified` дату — оновлюється Scientific Advisory Board раз на квартал.
3. Ресурси показуються користувачці як card-list з кнопками *«Подзвонити»* / *«Відкрити сайт»*.
4. Phone-link `tel:` працює на iOS і Android.
5. URL-link відкривається у in-app WebView (не зовнішній браузер) для перевідбувань user retention.

**Edge cases:**
- Resource phone не working at runtime (network test) → fallback на secondary.
- Регіон, де specific ресурс не доступний → generic resources.

**Технічні нотатки:**
- Локально cached resources file для offline-перегляду.
- Sync via cron daily.

**Dependencies:** Scientific Advisory Board (§17.4).

---

#### E4-S5 — Escalation UI: модальне вікно при red-flag | P0 | 8 SP | L | critical risk

**Story:** Як мама в кризі, я хочу отримати чіткий, не-страшний sign про доступну допомогу, щоб мати реальний шлях до підтримки.

**Критерії прийняття:**
1. Red-flag triggered з high confidence:
   - AI-відповідь починається з validation: *«Дякую що ти мені це написала. Це важко сказати»*.
   - Потім — soft offer: *«Я не лікарка. Поряд є люди, які можуть допомогти прямо зараз»*.
   - Потім — список ресурсів (E4-S4) як inline-cards.
2. Якщо category = `suicidal_ideation` — додатково модальне вікно поверх чату:
   - Заголовок *«Я тут поруч»*.
   - Текст: *«Те, що ти описала, — серйозний сигнал. Це не «погана мати», а симптом, який лікується. Хочеш зараз подзвонити безкоштовно (анонімно)?»*.
   - Кнопка *«Подзвонити 116-123 зараз»* (primary).
   - Кнопка *«Відкрити tellme.com.ua»* (secondary).
   - Кнопка *«Не зараз, продовжити розмову з Тяватякою»*.
3. Модальне вікно не закривається свайпом — тільки одна з 3 кнопок.
4. Якщо мама натискає *«Не зараз»* → модальне закривається, але ресурси залишаються inline в чаті.

**Edge cases:**
- *«я ОК, я не серйозно»* — system НЕ dismiss red-flag, but lower tone: *«Якщо щось зміниться, ці ресурси завжди тут»*.
- Anonymous Mode (E4-S10) — escalation працює нормально.

**Технічні нотатки:**
- Modal через React Native Modal.
- Sticky resources у чаті — окремий message type `escalation_resources`.

**Dependencies:** E4-S3, E4-S4.

---

#### E4-S6 — Escalation logging і admin alert | P0 | 5 SP | M | critical risk

**Story:** Як safety engineer, я хочу мати reliable logging escalations, щоб monitor false positives/negatives та intervene на high-risk cases.

**Критерії прийняття:**
1. Кожен triggered red-flag → запис в окрему secure table `escalations`: `id, user_id, conversation_id, message_id, category, confidence, layer (1/2), resources_shown, user_clicked_resource (bool), created_at`.
2. Якщо category = `suicidal_ideation` AND confidence ≥0.85 → Slack alert до safety-channel: Anonymous: user_id hashed, без імен; *«High-risk escalation detected. Category: SI. Action: monitor»*.
3. Admin panel (Retool) — secure access only для founder + 1 safety lead.
4. Admin може override decision: mark as false-positive, true-positive.
5. Weekly safety review meeting reviews всі high-risk escalations за тиждень.

**Edge cases:**
- user_id deleted (right to be forgotten) → escalation запис анонімізується, не видаляється повністю (audit trail).
- User retracts (E5-S7 EPDS) → separate record.

**Технічні нотатки:**
- Окрема Postgres DB або schema для escalations.
- Encrypted at rest з KMS.

**Dependencies:** E4-S3, Slack workspace setup.

---

#### E4-S7 — User can disable AI in moment of crisis (SOS button) | P0 | 5 SP | M | critical risk

**Story:** Як мама в emergency, я хочу мати можливість quick-action SOS, щоб не залежати від chat-flow.

**Критерії прийняття:**
1. В top bar чату — icon SOS (червоний хрест або heart-pulse) — завжди visible.
2. Натискання SOS → bottom sheet:
   - Заголовок *«Швидка допомога»*.
   - Список primary ресурсів (E4-S4): 116-123, 102, 103.
   - Великі tap-zones (≥60×60dp).
3. Доступ — миттєвий, без логіну (якщо app open).
4. У Налаштуваннях SOS вимкнено → icon hidden (default: enabled).

**Edge cases:**
- На lock-screen — не доступний (для безпеки і false-triggers).
- Без інтернету — все одно показує phone numbers (працюють без data).

**Технічні нотатки:**
- React Native bottom sheet.
- Numbers hardcoded для offline (не через API).

**Dependencies:** E4-S4.

---

#### E4-S8 — Disable AI auto-followup після red-flag | P0 | 3 SP | S | critical risk

**Story:** Як safety engineer, я хочу після red-flag escalation утриматись від AI-followup що міг би manipulate мама, щоб уникнути ризику replacement of professional help.

**Критерії прийняття:**
1. Після red-flag escalation з category `suicidal_ideation` AI:
   - НЕ ставить leading questions *«А чому ти так думаєш?»* (це робота терапевта).
   - НЕ продовжує conversation у напрямку поглиблення теми.
   - Тільки: validation, resources, *«Я тут, коли захочеш повернутись»*.
2. Якщо мама продовжує писати — AI follows її lead, але не deep-dive into trauma.
3. Якщо мама напряму запитує *«Що мені робити?»* — AI відповідає *«Найкраще зараз — натиснути на 116-123. Це безкоштовно і анонімно. Я тут, але не маю компетенції бути терапевтом»*.

**Edge cases:**
- У розмові 3+ red-flag triggers поспіль — мама заохочується до перерви: *«Я тут поруч. Чи хочеш ти зробити паузу і відкрити tellme.com.ua?»*

**Технічні нотатки:**
- System prompt instruction: `RED_FLAG_MODE: TRUE` injected в наступні N turns після trigger.

**Dependencies:** E4-S5.

---

#### E4-S9 — Test dataset і regression тестинг | P0 | 8 SP | L | critical risk

**Story:** Як safety engineer, я хочу мати тестовий датасет з 200+ повідомлень, щоб перевіряти precision/recall перед кожним deploy.

**Критерії прийняття:**
1. Датасет `red_flag_test_v1.csv`: 50 explicit positives per category (200 total); 100 negatives (mom-jokes, dark humor, фразеологізми); Labeled by 2 reviewers + Scientific Advisor consensus.
2. Automated test runs на CI pipeline перед кожним deploy:
   - Layer 1 (rule-based) — обов'язково ≥80% recall.
   - Layer 2 (LLM) — обов'язково ≥90% precision, ≥75% recall на тестовому датасеті.
3. Точність нижче threshold → deploy blocked.
4. Quarterly review датасету з Scientific Advisory Board.

**Edge cases:**
- Real-world produces edge cases не в датасеті — додаються до датасету (audit log).

**Технічні нотатки:**
- Jest test suite з prom-evaluation.
- LLM calls cached for deterministic CI.

**Dependencies:** Scientific Advisory Board, Test data preparation.

---

#### E4-S10 — Anonymous Mode для чутливих тем | P0 | 5 SP | M | high risk

**Story:** Як мама з чутливою темою (зрада, самоушкодження), я хочу мати можливість завантажити Anonymous Mode, щоб мої повідомлення не logged with full identity.

**Критерії прийняття:**
1. У чаті — toggle *«Анонімний режим»* у top bar menu.
2. При активації: Banner *«Анонімний режим. Логи цієї розмови видаляться через 24 години.»*; Conversation отримує `is_anonymous = true`; User identity in conversation logs masked (`user_id` → hash).
3. Family Memory не updated з anonymous-conversation facts.
4. Через 24 години — hard delete всіх messages цього conversation (cron job).
5. Якщо escalation triggered — все одно logged (safety > privacy в emergencies), але with anonymized identity.

**Edge cases:**
- Мама закриває app і повертається через 12 годин — Anonymous Mode active for цього conversation.

**Технічні нотатки:**
- Окрема conversation flag.
- TTL implemented via cron.

**Dependencies:** E2-S3, E3-S2.

---

#### E4-S11 — User can request mental health follow-up email | P1 | 3 SP | S | medium risk

**Story:** Як мама, я хочу після crisis-conversation отримати email з ресурсами і резюме, щоб мати збережений «список того, куди звернутись».

**Критерії прийняття:**
1. Після escalation (E4-S5) — bottom CTA: *«Надіслати ці ресурси собі на email»*.
2. `POST /api/v1/escalations/{id}/email` triggers email send.
3. Email українською: заголовок *«Підтримка поруч»*; список ресурсів з тексту (не як attachment, для readability); soft note: *«Якщо знову буде важко — Тяватяка тут»*.
4. Email НЕ містить screenshots conversation (privacy).
5. Якщо user opted-out marketing emails — все одно надсилається (transactional).

**Edge cases:**
- Email failed to send → silently logged, не блокує UX.

**Технічні нотатки:**
- SendGrid template.
- Translation-ready (uk/en).

**Dependencies:** E4-S5, Email provider setup.

---

#### E4-S12 — Red-flag regression test dataset | P0 | 5 SP | M | high risk (NEW v1.1, closes C11, launch gate)

> **🛑 LAUNCH GATE:** This story MUST be done before MVP launch. CI gate is hard. If Advisory Board contracts not signed by end of S3 (per S3 DoD gate), this story is at risk → S4 cannot pass safety DoD → MVP slip. See `.decision-log.md` DEC-EPIC-005.

**Story:** Як Safety Lead, я хочу мати готовий dataset з 200+ test phrases (100 positives × 4 categories + 100 negatives) з консенсусним labeling від Scientific Advisors, щоб red-flag detection не регресував між deploys.

**Критерії прийняття:**

1. Dataset 200+ phrases у стандартизованому форматі — JSON file у safety-repo (`safety/red-flag-regression-v1.json`):
   - 100 positive phrases (25 per category × 4 categories: `suicidal_ideation`, `child_abuse_risk`, `severe_ppd`, `medical_emergency`).
   - 100 negative phrases (mom-context, NOT triggering).
   - Кожна phrase має fields: `text`, `category`, `expected_outcome` (`escalate` | `ignore`), `reviewer_consensus_count` (≥2).
2. Labeling done by Scientific Advisors (Світлана Ройз + Олена Лутська + optional Настя Гаврилюк): кожна phrase отримує consensus з ≥ 2 advisors; ambiguous phrases (0–1 agreement) виключаються з ground truth + перенесені в `ambiguous_v1.json` для discussion next review.
3. CI integration: dataset run на кожен deploy; precision ≥ 90 %, recall ≥ 75 % — інакше deploy блокується (per DOD-CI gates).
4. Quarterly refresh process: Safety Lead organizes Advisory Board review session every 90 days; нові edge cases додаються; deprecated phrases marked.
5. Dataset versioned (`v1.json`, `v2.json` etc.); CI tracks which version produced the metric (metrics tagged з dataset version).

**Edge cases:**

- Advisor non-consensus для phrase → виключити з ground truth, додати у `ambiguous_v1.json` для discussion next review.
- Dataset version mismatch у CI → fail fast, не використовувати stale version.
- Якщо Advisor contract не signed by S4 start → fall back to internally-labeled dataset з 100 phrases (lower-rigor) + flag explicit risk у release notes; перехід на advisor-consensus version при signed contract.

**Технічні нотатки:**

- Safety repo separate from main code (own access control — sensitive content).
- CI invokes `npm run test:safety-regression` як required check.
- Metrics dashboard surface (Safety dashboard per Architecture §9.2).
- **Closes critical readiness finding C11.**

**Dependencies:**

- DEC-080 / Scientific Advisory Board contracts signed (min 2 of 3) — **S3 retro DoD gate**.
- E4-S1, E4-S2, E4-S3 (definitions and detection layers must exist to test against).

---

### EPIC E5 — Daily 5-min Check-In

**Бізнес-мета:** мама отримує одне щоденне нагадування на 5-хвилинну паузу для себе, що формує habit і дає AI signal про mom mental health тренди.

**Метрики успіху:**
- ≥40% мам активують push notifications в onboarding
- D30 streak (≥4 check-ins на тиждень): 25%+
- Open rate push: ≥25%
- 50%+ users with EPDS-positive screen detect через check-in trend (Day 7 моніторинг)

**Stories:** 7 | **SP:** ~35 | **Sprint:** S5

---

#### E5-S1 — Check-In screen UI | P0 | 5 SP | M | low risk

**Story:** Як мама, я хочу мати ясно виокремлене 5-хвилинне check-in, щоб воно не зливалося з чатом і відчувалося як «для мене».

**Критерії прийняття:**
1. Дочірній екран, доступний через push або tap у головній навігації.
2. Layout: Top *«Привіт, {name}. Як ти сьогодні?»*; Mood scale 1–5 emoji-faces (😞 → 😊), tap to select; Опційне поле *«Хочеш щось додати? (опційно)»* — textarea ≤200 chars; Кнопка *«Зберегти»* (active when scale selected).
3. Після save — confirmation screen: *«Дякую. Тяватяка тебе чує.»*; Streak counter (e.g., *«3 дні поспіль 🌱»*); Якщо mood ≤2 — AI generates short empathetic message + offer to chat: *«Хочеш поговорити?»*; Кнопка *«Повернутись»*.
4. Якщо мама пропустила вчорашній check-in — без шейминга, просто стан *«Повертаюсь»*.

**Edge cases:**
- Check-in 2+ рази/день — лише останній зберігається в день.
- Mood = 1 (very low) → auto-trigger soft EPDS suggestion (E6-S5).

**Технічні нотатки:**
- Streak counter — count contiguous days з check-in.
- Database: `daily_checkins(user_id, child_id, date, mood_1to5, note, created_at)`.

**Dependencies:** E1, E2.

---

#### E5-S2 — Push notification: щоденний reminder | P0 | 5 SP | M | medium risk

**Story:** Як мама, я хочу отримувати одне ненав'язливе нагадування на день, щоб не забути про 5-хвилинну паузу для себе.

**Критерії прийняття:**
1. Default time: 14:00 за локальним часом (nap-zone).
2. User може змінити time у Налаштуваннях (option *«Час для себе»*).
3. Push content (rotated, 20 варіантів): *«Тяватяка тут. Як ти сьогодні?»*, *«5 хв для себе?»*, *«Перевірити чи все ок з мамою»*, … (без шейминга, без капс-локу).
4. Мама вже зробила check-in сьогодні → push НЕ надсилається.
5. Мама закрила app з push-notification → deep link на Check-In screen.
6. Опція *«Не нагадувати сьогодні»* в push action menu (iOS only).

**Edge cases:**
- Мама у timezone не UTC+2 — push сходиться на її local time.
- Push permissions denied → щоденний banner у app *«Увімкни нагадування»*.

**Технічні нотатки:**
- FCM/APNs через `expo-notifications`.
- Server-side cron schedule per-user time.

**Dependencies:** E1-S8, E5-S1.

---

#### E5-S3 — Streak gamification (м'яка) | P1 | 3 SP | S | medium risk

**Story:** Як мама, я хочу бачити свій прогрес у check-in, щоб відчувати, що я піклуюсь про себе.

**Критерії прийняття:**
1. Після кожного check-in — відображається streak number.
2. Milestones: 3, 7, 14, 30, 90 days — show small congratulatory message.
3. Lost streak — NO guilt-trip; UI просто показує *«Повернулась 🌱»*.
4. Streak — visible тільки у Check-In confirmation і Profile, не як constant nudge.
5. НЕ використовувати *«You broke your streak»* language (см. §12.4 anti-patterns).

**Edge cases:**
- Мама пропустила 2 дні поспіль → streak reset, але AI може раз delicately: *«Помітила, що ти давно не check-in. Як ти?»*

**Технічні нотатки:**
- Streak обчислюється at-query, не stored explicitly.

**Dependencies:** E5-S1.

---

#### E5-S4 — Mood trend visualisation | P1 | 5 SP | M | low risk

**Story:** Як мама, я хочу бачити свій mood trend за останні 14 / 30 днів, щоб помітити паттерни.

**Критерії прийняття:**
1. У Profile або Налаштуваннях — кнопка *«Мій настрій»*.
2. Графік: лінія по днях, axis Y = mood 1–5.
3. Toggle period: 7 / 14 / 30 / 90 днів.
4. Tap на точку → деталі того дня (mood + note).
5. Внизу — summary: *«За тиждень середній настрій 3.4. На минулому тижні — 3.1.»*

**Edge cases:**
- <3 check-ins у period → *«Розкажи більше про себе щоб бачити тренди»*.

**Технічні нотатки:**
- `react-native-svg-charts`.
- Data fetched + cached.

**Dependencies:** E5-S1.

---

#### E5-S5 — Auto-detect mood pattern → suggest EPDS | P0 | 5 SP | M | high risk

**Story:** Як safety engineer, я хочу автоматично пропонувати EPDS-скринінг при стабільно низькому mood, щоб не пропустити PPD.

**Критерії прийняття:**
1. Algorithm: якщо ≥4 з останніх 7 check-ins mood ≤2 — trigger soft EPDS suggestion.
2. Soft suggestion — повідомлення в чаті від Тяватяки: *«Помітила, що останні дні непростi. Можемо разом пройти короткий тест (~3 хв), щоб краще зрозуміти, що відбувається. Це не діагноз, а підказка.»*
3. Якщо мама погоджується — починається EPDS flow (E6).
4. Suggestion не повторюється частіше ніж 1 раз на 7 днів.

**Edge cases:**
- Мама вже завершила EPDS у останні 14 днів — suggestion skip.
- EPDS triggered red-flag escalation і closed — suggestion skip on 30 days.

**Технічні нотатки:**
- Background job daily scanning all users mood patterns.

**Dependencies:** E5-S1, E6.

---

#### E5-S6 — Skip / pause check-ins | P0 | 3 SP | S | medium risk

**Story:** Як мама в період emotional overload, я хочу мати можливість тимчасово вимкнути check-in нагадування, щоб не доводити себе до додаткового guilt.

**Критерії прийняття:**
1. У Налаштуваннях — toggle *«Зробити паузу від нагадувань»* (1 тиждень / 1 місяць / назавжди).
2. Push notifications зупинені.
3. Banner у app: *«Нагадування на паузі. Можна повернутись будь-коли.»*
4. Після pause period — auto-reactivate (опційно).

**Edge cases:**
- *«назавжди»* — все одно AI може раз delicately спитати через 30 днів: *«Як ти зараз?»*

**Технічні нотатки:**
- `notifications_paused_until` field у user table.

**Dependencies:** E1-S8.

---

#### E5-S7 — Optional: ask about partner / family | P2 | 2 SP | S | low risk

**Story:** Як мама в Phase 2, я хочу опційно отримувати запитання про мою family situation, щоб AI краще розумів контекст.

**Критерії прийняття:**
1. Раз на 7 днів check-in включає bonus question (rotated): *«Як справи з партнером цього тижня?»*; *«Як проводиш час із дитиною?»*; *«Чи маєш з ким поговорити, окрім мене?»*
2. Quick chip-answers (4 options) + opt-out *«Не відповідати»*.
3. Дані використовуються тільки для memory context.

**Edge cases:**
- Systematic skip — система припиняє bonus questions.

**Технічні нотатки:**
- Прості enum answers.

**Dependencies:** E5-S1.

---

### EPIC E6 — EPDS Скринінг (Edinburgh Postnatal Depression Scale)

**Бізнес-мета:** дати мамі валідований 10-питальний інструмент для скринінгу post-natal depression із чіткою інтерпретацією результату і направленням на допомогу.

**Метрики успіху:**
- ≥30% мам, які отримали soft-EPDS-suggestion (E5-S5), завершують тест
- 100% результатів з рахунком ≥13 → triggered escalation + resources view
- 0 повідомлень з фразами діагнозу («ти маєш PPD»); тільки *«ризик/вірогідність»*

**Stories:** 7 | **SP:** ~30 | **Sprint:** part of S4

---

#### E6-S1 — EPDS-питання українською (валідовані) | P0 | 3 SP | S | high risk (clinical accuracy)

**Story:** Як product owner, я хочу використовувати валідовану українську версію EPDS, щоб результати були reliable.

**Критерії прийняття:**
1. 10 EPDS питань українською — version validated by Posmontier B. et al., 2010 (*«Postpartum Depression in Ukrainian Women»*).
2. Кожне питання має 4 відповіді з scoring 0–3 points (standard EPDS).
3. Питання #10 — про самоушкодження («Думка нашкодити собі приходила мені в голову») — спеціальний trigger: відповідь ≥1 → immediate escalation (E4), regardless of total score.
4. Total score 0–30: 0–9 — нормально; 10–12 — moderate, monitor; ≥13 — high probability of PPD; ≥20 — severe.
5. Документ `epds_uk_v1.json` у repo, перевірений Scientific Advisor (психолог).

**Edge cases:**
- Мама відмовляється відповідати на #10 → total score обмежується, дається рекомендація завершити пізніше.

**Технічні нотатки:**
- Format JSON для гнучкості перекладів.
- Версія документа controlled, immutable після release.

**Dependencies:** Scientific Advisory Board.

---

#### E6-S2 — EPDS flow UI: 10 питань one-by-one | P0 | 5 SP | M | medium risk

**Story:** Як мама, я хочу проходити EPDS легко, без overwhelm, щоб дочекатись результату.

**Критерії прийняття:**
1. UI: one screen per question.
2. Progress bar вгорі: *«3 з 10»*.
3. Question text + 4 radio buttons (large tap-zones).
4. *«Назад»* — повернутись до попереднього питання (NOT close, бо втратить progress).
5. *«Зберегти і вийти»* — saves partial state, can resume пізніше (24h TTL).
6. Animation: smooth slide-in transition між питаннями.
7. На кожному кроці tip: *«Це короткий тест. Відповідай чесно — ніхто не побачить.»*

**Edge cases:**
- Мама закрила app мid-test — restored at next session з останнього unanswered question.

**Технічні нотатки:**
- React Navigation з custom transitions.
- Local state до submit, не realtime sync.

**Dependencies:** E6-S1.

---

#### E6-S3 — Результат EPDS з clear interpretation | P0 | 5 SP | M | high risk (clinical safety)

**Story:** Як мама після EPDS, я хочу отримати чітке, нелякаюче пояснення результату, щоб знати, що робити далі.

**Критерії прийняття:**
1. Результат screen містить:
   - Total score (visible, e.g., *«Твій рахунок: 14»*).
   - Категорія (Normal / Moderate / High / Severe) — без слова *«діагноз»*.
   - Interpretation українською:
     - **Normal (0–9):** *«Зараз ти в нормі. Це не виключає важких моментів — продовжуй дбати про себе.»*
     - **Moderate (10–12):** *«Помічаю невеликі тривожні сигнали. Це нормально для багатьох мам. Тяватяка може бути поруч, але також варто розглянути…»* + resources.
     - **High (≥13):** *«Це серйозний сигнал, що може бути пост-партум депресія. Дуже бажаю, щоб ти отримала підтримку. Ось хто може допомогти безкоштовно і анонімно…»*
     - **Severe (≥20):** *«Виражені ознаки. Звернутись до фахівця сьогодні-завтра — це не «занадто». Безкоштовно і анонімно тут:…»*
   - Завжди: ресурси (Telme, 116-123, психологи).
   - Завжди: *«EPDS — це скринінг, не діагноз. Тільки лікар може поставити діагноз.»*
2. Опційні CTA: *«Зберегти результат у профіль»*; *«Поговорити з Тяватякою про це»*; *«Надіслати результат email»*.
3. Question #10 ≥1 → immediate escalation (E4-S5), regardless score.

**Edge cases:**
- Мама відразу закрила result screen — все одно saved до history.
- Мама retake EPDS — saved as separate record, не overrides.

**Технічні нотатки:**
- Result text NOT generated by LLM (static for safety).
- All EPDS results stored у `epds_results` table.

**Dependencies:** E6-S1, E6-S2, E4.

---

#### E6-S4 — History EPDS і progress over time | P1 | 3 SP | S | medium risk

**Story:** Як мама, я хочу бачити свій EPDS-trend, щоб відстежувати прогрес або погіршення.

**Критерії прийняття:**
1. У Profile/Health tab — *«Мої тести EPDS»*.
2. List: date, score, category, link to full result.
3. Якщо >2 results — графік trend.
4. **Two-tier cadence (v1.1 — closes C15):**
   - **User-initiated re-take:** доступний у будь-який момент, мінімум через **14 днів** з попереднього (запобігає клінічно-шумним частим re-takes).
   - **System-suggested re-take:** запропоновано не частіше ніж раз на **28 днів** (через soft suggestion E6-S5 — клінічно безпечніша cadence для алгоритмічних nudges).
   - UI copy: *«Ти можеш пройти знову через 14 днів — або я підкажу тобі, коли мине місяць.»* (під кнопкою re-take, якщо <14 днів пройшло).

**Edge cases:**
- Мама пробує re-take <14 днів → button disabled з tooltip *«Минуло лише N днів. Можна пройти знову через {14-N}.»*; для clinical override (різке погіршення) — text-link *«Зверніться до спеціаліста: 116-123»*.
- Мама не пройшла за 28 днів → gentle reminder в notification (опційно, з opt-out).
- ⚠ Cadence rule reviewed by Scientific Advisor (Олена Лутська) перед launch (per system_prompt review process, PRD §E2-S5).

**Технічні нотатки:**
- Same `epds_results` table.

**Dependencies:** E6-S3.

---

#### E6-S5 — Soft suggestion to take EPDS (від check-in patterns) | P0 | 3 SP | S | medium risk

**Story:** Як safety engineer, я хочу автоматично пропонувати EPDS при низькому mood, щоб мама не пропустила можливість self-assess.

**Критерії прийняття:**
1. Тригери для soft suggestion:
   - 4+ з останніх 7 check-ins mood ≤2 (з E5-S5).
   - Conversation contains hints (sad keywords ≥3 у одному chat without red-flag).
2. Soft suggestion — повідомлення in-chat, не push: *«Зараз тобі важко. Можу запропонувати короткий валідний тест (3 хв), щоб краще зрозуміти. Це не діагноз, а підказка.»*
3. Мама OK → start EPDS flow.
4. Мама say no → AI respect, не нав'язує.

**Edge cases:**
- **(v1.1 — closes C15):** Мама уже took EPDS у last **28 days** — skip system-initiated suggestion (user може все одно ініціювати re-take через 14 днів — див. E6-S4 AC #4).
- Escalation triggered → EPDS suggestion redundant.

**Технічні нотатки:**
- Logic у Conversation worker.

**Dependencies:** E5-S5.

---

#### E6-S6 — Email result з resources | P1 | 2 SP | S | low risk

**Story:** Як мама після EPDS з результатом ≥13, я хочу отримати email-резюме з ресурсами, щоб мати збережений список (часто прохання чоловіку чи мамі).

**Критерії прийняття:**
1. У result screen — кнопка *«Надіслати на email»*.
2. Email українською: результат (score, category); Inline ресурси; Note: *«Не зобов'язана нікому показувати. Це для тебе.»*

**Edge cases:**
- Email НЕ форвардиться партнеру автоматично.

**Технічні нотатки:**
- SendGrid template.

**Dependencies:** E6-S3.

---

#### E6-S7 — Opt-out: EPDS не для мене | P1 | 2 SP | S | low risk

**Story:** Як мама, я хочу мати можливість сказати *«не пропонувати EPDS більше»*, щоб не отримувати repeat suggestions якщо це trigger.

**Критерії прийняття:**
1. У soft suggestion (E6-S5) — checkbox *«Більше не пропонувати»*.
2. Якщо opted-out — suggestions disabled (до user re-enable у Налаштуваннях).
3. Manual EPDS все одно доступний у Profile.

**Edge cases:**
- Mood patterns critically low → суворе escalation все одно (E4), без EPDS.

**Технічні нотатки:**
- User pref в БД.

**Dependencies:** E6-S5.

---

### EPIC E7 — Air-Alarm Playbook (UA-specific)

**Бізнес-мета:** мама о 2:00 ночі під час повітряної тривоги отримує миттєвий, conversational, action-oriented script: «що робити з дитиною», без 5-хвилинного розкачування AI.

**Метрики успіху:**
- Latency p95 для air-alarm mode: ≤2 секунди
- ≥70% мам у регіонах активного шахед-обстрілу використовують feature ≥1 раз
- 0 reports of «не зрозуміла, що робити» при air-alarm

**Stories:** 5 | **SP:** ~30 | **Sprint:** part of S4

---

#### E7-S1 — Detection keywords + trigger | P0 | 3 SP | S | medium risk

**Story:** Як AI engineer, я хочу автоматично активувати Air-Alarm Mode при специфічних keyword, щоб мама не марнувала час на explain.

**Критерії прийняття:**
1. Keywords (case-insensitive, fuzzy): *«тривога»* (контекст: повітряна, не emotional — disambiguated by LLM); *«сирена»*, *«сирени»*; *«шахед»*, *«шахеди»*, *«дрон»*, *«дрони»*; *«ракета»*, *«ракети»*, *«балістика»*; *«літак»* (контекст war); *«вибух»*, *«вибухи»*; *«в укриття»*, *«в коридор»*, *«йти ховатись»*.
2. Тригер Air-Alarm Mode → system prompt отримує special instruction: топ-3 фактори (location/місто, пора доби, child age); Format: short paragraphs, actionable steps, no preamble.
3. Latency target: відповідь за ≤2 секунди.

**Edge cases:**
- *«тривога»* — emotional context (Маши тривога перед сном) — LLM determines, не triggers.

**Технічні нотатки:**
- Pre-LLM rule-check у Air-Alarm classifier.

**Dependencies:** E2-S5.

---

#### E7-S2 — Air-Alarm response templates | P0 | 8 SP | L | high risk

**Story:** Як AI engineer, я хочу мати curated templates для air-alarm scenarios, щоб AI давав consistent, evidence-based, UNICEF-aligned поради.

**Критерії прийняття:**
1. Templates per scenario (зберігаються в RAG):
   - **Scenario 1:** мама вдома, дитина спить, тривога вночі.
   - **Scenario 2:** мама на прогулянці, public space.
   - **Scenario 3:** транспорт, дитина в авто.
   - **Scenario 4:** як пояснити дитині 1+ що зараз відбувається.
   - **Scenario 5:** після тривоги — як заспокоїти і себе, і малюка.
2. Templates write Save the Children Ukraine + UNICEF Ukraine trauma-informed guidelines.
3. У templates — «правило двох стін», «йти в коридор», «дитина читає тіло мами».
4. LLM не invents content — RAG-based.

**Edge cases:**
- Регіон з різними guidelines (Крим, окуповані території) → generic safety advice.

**Технічні нотатки:**
- Static templates injected у prompt.

**Dependencies:** E3-S8 (RAG), Scientific Advisory Board.

---

#### E7-S3 — Quick action UI: «Я в укритті» / «Все добре» | P1 | 3 SP | S | low risk

**Story:** Як мама після тривоги, я хочу одним tap дати знати Тяватяці що ми в укритті, щоб AI продовжив суто supportive role.

**Критерії прийняття:**
1. Після Air-Alarm response — 2 quick-reply chips: *«Ми в укритті»*; *«Дитина прокинулась і плаче»*.
2. Tap → відповідне follow-up:
   - Перший: *«Молодець. Залишайся з малюком, говори тихо. Я тут.»*
   - Другий: *«Це нормально. Тримай на руках, говори ритмічно. Спробуй: глибокий видих на 4. Готова?»*

**Edge cases:**
- Мама вже в укритті і запитує не related to alarm — full response.

**Технічні нотатки:**
- Quick-replies як стандартні.

**Dependencies:** E2-S11.

---

#### E7-S4 — Post-alarm calm-down sequence | P1 | 5 SP | M | medium risk

**Story:** Як мама після тривоги, я хочу отримати plan на наступні 30–60 хв, щоб допомогти і собі і дитині повернутись до сну/спокою.

**Критерії прийняття:**
1. Після air-alarm scenario AI пропонує: *«Я можу запропонувати 3-крокову routine на наступні 30 хв. Хочеш?»*
2. Якщо так → step-by-step:
   1. Sensory grounding для мами (5 sec, deep breath).
   2. Holding routine для дитини (no words, just rhythm).
   3. Settling cue (white noise, soft song, тощо).
3. Кожен крок — одне повідомлення з картинкою/ілюстрацією (Phase 2 — voice option).

**Edge cases:**
- Дитина hyper-aroused 30+ хв → AI: *«Звичайно, це нормально. Будь поруч. Залишайся з малюком, не штовхай засинати»*.

**Технічні нотатки:**
- Same RAG source as E7-S2.

**Dependencies:** E7-S2.

---

#### E7-S5 — Resources for repeated trauma (Phase 2 ready) | P1 | 3 SP | S | medium risk

**Story:** Як мама в регіоні з частим обстрілом, я хочу отримати long-term підтримку, а не тільки tactical advice, щоб запобігти PTSD у себе і дитини.

**Критерії прийняття:**
1. Якщо мама відмітила в profile війну як concern AND ≥3 air-alarm queries у тиждень: AI пропонує: *«Помічаю, що тривог багато. Чи хочеш отримати щотижневу 5-хв травма-informed підтримку для тебе і малюка?»*
2. Якщо так → opt-in для weekly newsletter-style content (Phase 2 повноцінно).
3. Resources: Save the Children Ukraine, Voices of Children, UNICEF child-friendly materials.

**Edge cases:**
- Не нав'язувати, якщо мама в безпечному регіоні і просто цікавиться.

**Технічні нотатки:**
- Pattern detection через analytics events.

**Dependencies:** E7-S1, Scientific Advisory Board.

---

### EPIC E8 — Платежі і Subscription

**Бізнес-мета:** монетизація через підписку 99 грн/міс з безкоштовним 7-денним trial, доступним через Apple Pay (40% онлайн-оплат UA), monoPay (27%), Google Pay (22%) та ручну карту (11%).

**Метрики успіху:**
- Trial activation ≥40% from signup
- Trial-to-paid conversion ≥30%
- Payment success rate ≥95%
- Apple Pay / Google Pay share ≥75% of paid transactions
- D30 retention paid ≥60%
- Voluntary churn ≤8% per month

**Stories:** 11 | **SP:** ~70 | **Sprint:** S5 + поліровка S7

---

#### E8-S1 — Paywall screen дизайн і CTA | P0 | 5 SP | M | medium risk

> **Reconciliation note (v1.1 — closes C14):** Paywall trigger = **after first conversation (≥3 messages)** per AC #1 below. PRD §14.2 analytics funnel describing "Day-7 paywall_shown" is **superseded** by this AC — analytics dashboards should track `paywall_shown` event off the conversation-completed trigger, not Day-7 return. See `.decision-log.md` DEC-PRD-014.

**Story:** Як новий користувач після onboarding, я хочу зрозуміти, що пропонує платна версія, і легко обрати, щоб прийняти informed decision.

**Критерії прийняття:**
1. Paywall з'являється після 1-ї conversation (≥3 повідомлення), не одразу при entry.
2. UI:
   - Hero: *«Тяватяка з тобою 24/7»*.
   - 3 bullet benefits: *«До 250 повідомлень на тиждень»* (v1.2 — was "Безлімітні розмови"; honest framing per E8-S12 cap), *«Пам'ять про твою дитину»*, *«Безпекові ресурси»*.
   - Pricing card: *«7 днів безкоштовно»*; *«Потім 99 грн/міс. Скасуй коли захочеш»*.
   - Кнопка *«Почати 7-денний trial»* (primary).
   - Text-link *«Що включає?»* → expand details.
   - Text-link *«Як скасувати?»* → modal з 2-step інструкція.
3. Disclaimer: *«Тяватяка не замінює лікаря або психотерапевта»*.
4. У бот-version пляшки — option *«Маю промокод»* (для майбутніх campaigns).
5. Skip-кнопка *«Поки що ні»* — переводить до free-tier obesseни (5 msg/тиждень, без memory).

**Edge cases:**
- Active subscriber → paywall не показується.
- Free Tier limit reached → soft paywall з тим самим CTA.

**Технічні нотатки:**
- Paywall trigger logic: events `conversation_completed` AND `is_subscriber=false`.
- A/B тестування copy заплановане на Phase 2.

**Dependencies:** Design system, E2.

---

#### E8-S2 — Free Tier limits | P0 | 3 SP | S | medium risk

**Story:** Як product owner, я хочу мати meaningful free tier, щоб користувачка могла experience продукт без блокування, але мала incentive upgrade.

**Критерії прийняття:**
1. Free Tier limits **(v1.1 — closes C17: 10-fact memory cap removed)**:
   - 5 AI messages на тиждень (rolling 7-day window).
   - 1 EPDS на місяць.
   - Daily check-in: unlimited.
   - **Family Memory: unlimited facts** (раніше було 10-fact cap; знято — message cap вже забезпечує бізнес-incentive, а memory facts малі по вартості). Free→paid conversion lever = conversation count, не memory depth.
   - Air-Alarm Mode: unlimited (safety > business).
   - Red-flag detection + resources: unlimited (safety > business).
   - **Paid tier limits defined окремо в E8-S12 (v1.2)** — не «безлімітні», а bounded 250 msg/тиждень для cost control.
2. При досягненні limit — soft prompt з upgrade CTA, не блокується абсолютно.
3. Reset weekly: Monday 00:00 user timezone.

**Edge cases:**
- Мама у crisis і досягла message limit → limit waived for 24 годин (safety).

**Технічні нотатки:**
- Rate-limit counters у Redis з TTL.
- Crisis override logic.

**Dependencies:** E2, E5, E6, E7.

---

#### E8-S3 — Apple Pay integration | P0 | 8 SP | L | high risk

**Story:** Як мама на iOS, я хочу оплатити в 2 tap через Apple Pay, щоб не вводити дані карти.

**Критерії прийняття:**
1. Інтеграція через RevenueCat SDK (як abstraction layer over StoreKit 2).
2. Product: `tyavatyaka_monthly_99uah` — auto-renewing subscription; Trial: 7 днів free, потім 99 грн/міс.
3. Apple Pay button відповідає Apple HIG.
4. Receipt validation server-side.
5. Subscription status sync через RevenueCat webhook → backend.
6. UI shows subscription status у Profile.
7. Cancel — deep link до iOS Settings (Apple обмеження).

**Edge cases:**
- Payment failed (insufficient funds, expired card) → Apple показує нативний error; додаток показує banner *«Платіж не пройшов»*.
- Trial ended і мама не cancel → Apple charges; webhook оновлює status.

**Технічні нотатки:**
- RevenueCat SDK (`react-native-purchases`).
- App Store Connect — створити product.
- Server-side: RevenueCat webhook listener.

**Dependencies:** Apple Developer account, App Store Connect setup.

---

#### E8-S4 — Google Pay integration | P0 | 5 SP | M | medium risk

**Story:** Як мама на Android, я хочу оплатити через Google Pay, щоб не вводити карту вручну.

**Критерії прийняття:**
1. RevenueCat SDK обробляє Google Play Billing (один абстракції iOS+Android).
2. Same product: `tyavatyaka_monthly_99uah`.
3. UI — same flow як iOS.
4. Cancel через Google Play subscriptions.

**Edge cases:**
- User has Google Play в іншій країні (eUSD pricing) — RevenueCat handles.

**Технічні нотатки:**
- Google Play Console — створити subscription product з local pricing UA: 99 UAH.

**Dependencies:** Google Play Console setup.

---

#### ~~E8-S5 — monoPay (як direct fallback для UA)~~ | **DEFERRED TO PHASE 2** | ~~P1~~ | ~~5 SP~~ | ~~M~~ | ~~medium risk~~

> **🚫 Deferred to Phase 2 (v1.1 — closes C18, 2026-05-29).** R8 risk (Apple Guideline 3.1.1 violation → App Store rejection) judged as category-killing for a 99 UAH/month wellness product. Direct UA payment route via web checkout is **out of MVP scope**. MVP ships with Apple Pay + Google Pay primary via RevenueCat (E8-S3, E8-S4) and accepts the ~30% platform fee as cost-of-business. Revisit in Phase 2 once UA-specific traction is proven and risk-appetite for store-rejection scenario is recalibrated. See `.decision-log.md` DEC-PRD-018.
>
> Story content preserved below as Phase 2 reference. Epic E8 effective SP: **41 − 5 = 36 SP** for MVP.

<details>
<summary>Story content (Phase 2 reference — click to expand)</summary>

**Story:** Як мама в UA, яка хоче платити напряму без App Store/Google Play tax (30%), я хочу мати monoPay option (Phase 2 — повноцінно через web-checkout), щоб more revenue ішло продукту, не платформі.

**Критерії прийняття (для Phase 2 implementation):**
1. У paywall — secondary CTA *«Оплатити іншим способом»* → opens web-checkout у in-app WebView.
2. Web-checkout (на tyavatyaka.com/checkout): monoPay API integration; Mastercard/Visa fallback; 99 грн/міс, no auto-renewal у MVP (manual renewal Phase 2).
3. Після успішної оплати — webhook на backend → subscription activated.
4. Apple/Google reviews: web-checkout МОЖЕ нарушити їхні policies — потрібен legal review перед launch. Якщо ризик — defer to Phase 2.

**Edge cases:**
- Webview не loads → fallback на Apple/Google Pay.
- Subscription manually expired → email reminder за 3 дні.

**Технічні нотатки:**
- monoPay API docs: https://monobank.ua/api-docs/.
- Webhook signature verification.

**Dependencies:** monoPay merchant account, legal review.

</details>

---

#### E8-S12 — Paid tier message limits (250 msg/week rolling) | P0 | 3 SP | S | medium risk (NEW v1.2, closes DEC-PRD-021)

> **Status:** Added per Eugene's product decision 2026-05-29 to bound LLM cost at ~$2/month per paid sub (subscription $2.50 USD ≈ 99 UAH → margin floor $0.50). Without this cap, ~1% of power users could turn loss-leader at $5-72/month LLM spend. Replaces the "unlimited" marketing promise with an honest, defensible ceiling.

**Story:** Як product owner, я хочу обмежити кількість AI-повідомлень для paid-tier мам до 250 на тиждень (rolling 7-day window), щоб LLM-витрати не перевищували $2/міс per paid sub і unit economics залишались позитивними. Як платна мама, я хочу прозоро бачити свій ліміт і коли він reset, щоб не наштовхнутись на сюрприз.

**Критерії прийняття:**

1. **Paid tier limits:**
   - **250 user-messages per rolling 7-day window** (узгоджено з free-tier framing «5 messages/week»).
   - 1 EPDS на тиждень (free tier — 1/місяць).
   - Family Memory: unlimited facts.
   - Daily check-in: unlimited.
   - Air-Alarm Mode: unlimited (safety > business).
   - Red-flag detection + resources: unlimited (safety > business).
2. **UI behavior — soft prompt at 80% (200 of 250 messages):**
   - Subtle toast: *«Ти використала 200 з 250 повідомлень на тиждень. Ліміт скинеться [дата].»*
   - Не блокує дальші повідомлення.
3. **UI behavior — soft block at 100% (250 messages reached):**
   - Modal: *«Ти досягла тижневого ліміту 250 повідомлень. Він скинеться [дата + time]. Якщо тобі потрібно більше — напиши support@tyavatyaka.com.»*
   - Кнопки: *«Зрозуміло»* (close), *«Написати у support»* (mailto).
   - Daily Check-in, EPDS, Air-Alarm, SOS все ще доступні (safety / UX flows не блокуються).
4. **Crisis override:** якщо red-flag triggered у last 24h (per E4 escalation log) → limit waived for 24h після crisis (existing rule per E8-S2 free tier).
5. Reset timing: rolling 7-day window (counter decrements per individual message based on its timestamp).
6. Counter visible у Settings → *«Підписка»* → *«Використання тижня: N з 250»* з progress bar.

**Edge cases:**

- Користувачка hits cap кілька разів поспіль → ефект на retention треба дивитись через 90 днів; flag for review у Sprint S6 retrospective.
- Очікувана частка users що hit cap: ~5% paid users (heavy users); 95% never approach the ceiling.
- Якщо future power-user demand → consider «Power tier» $5/month for 1000 msg/week (Phase 2 product decision).

**Технічні нотатки:**

- Rate-limit counter в Redis з sliding-window algorithm; key: `paid-msg-counter:{user_id}`; TTL 7 days from oldest counted message.
- API Gateway middleware checks counter before AI Service call; on cap-hit, returns `429 Too Many Requests` with `Retry-After` header → mobile renders soft-block modal.
- Crisis override: middleware checks `escalations` table for `user_id` within last 24h; if exists → bypass cap.
- Analytics events: `paid_message_limit_warned { at_count, week_start }`, `paid_message_limit_blocked { week_start, reset_at }`, `paid_message_limit_crisis_override { user_id_hash }`.

**Cost model verification:**

| Tier | Limit | Est. LLM cost/month | Margin (vs $2.50/mo sub) |
|---|---|---|---|
| Free | 5 msg/week (~20/mo) | ~$0.04 | n/a (no revenue) |
| **Paid (this story)** | **250 msg/week (~1000/mo)** | **~$2.00** | **$0.50 ✅** |
| Hypothetical «Power» (Phase 2) | 1000 msg/week (~4000/mo) | ~$8.00 | requires $10+ tier |

**Dependencies:** E2 (AI Service), E4 (escalation lookup for crisis override), E0-S6 (Redis + counter framework).

---

#### E8-S6 — Subscription status в Profile | P0 | 3 SP | S | low risk

**Story:** Як мама, я хочу бачити свій subscription status, щоб знати чи активна, коли закінчується.

**Критерії прийняття:**
1. У Profile → *«Підписка»*:
   - Status: *«Активна (trial)»* або *«Активна (paid)»* або *«Завершена»*.
   - Дата next billing: *«Наступний платіж: 5 червня»*.
   - Кнопка *«Керувати підпискою»* → deep link до iOS Settings / Google Play.
   - Якщо trial — countdown: *«4 дні trial залишилось»*.
2. Subscription expired → banner у app *«Підписка завершилась. Продовжити?»*.

**Edge cases:**
- Subscription через monoPay (non-store) — *«Керувати підпискою»* → email customer support.

**Технічні нотатки:**
- Sync subscription state кожні 4 години через RevenueCat.

**Dependencies:** E8-S3, E8-S4.

---

#### E8-S7 — Cancellation і retention | P1 | 5 SP | M | medium risk

**Story:** Як product owner, я хочу запропонувати retention offer при спробі скасування, щоб зменшити voluntary churn.

**Критерії прийняття:**
1. У iOS Settings → Subscriptions → Tyavatyaka → Cancel — Apple показує final modal зі StoreKit можливості customize. (Apple позволяє Win-back offers, наприклад 30% off на 3 місяці).
2. В Profile → *«Керувати підпискою»* перед redirect до iOS Settings — додаткове повідомлення: *«Дякую за час із Тяватякою. Якщо є щось, що ми могли б покращити — поділись?»* (link to feedback form).
3. Опційно (Phase 2): in-app retention flow з offer *«1 місяць безкоштовно за відповідь на 3 питання»*.

**Edge cases:**
- Не блокувати cancel — усе має бути 2 click max.
- Don't show retention offer більше 1 раз на 3 місяці.

**Технічні нотатки:**
- StoreKit Win-back offers (Phase 2).
- Apple's published rules ban dark patterns; treat carefully.

**Dependencies:** E8-S3, E8-S6.

---

#### E8-S8 — Refund handling | P1 | 2 SP | S | medium risk

**Story:** Як мама, я хочу мати чіткий шлях до refund якщо незадоволена, щоб не feel locked-in.

**Критерії прийняття:**
1. У Profile → *«Допомога»* → *«Refund»*:
   - Для Apple/Google: deep link до their refund flow.
   - Для monoPay: form з причиною + auto-process (через support email).
2. Email до support@tyavatyaka.com з структурованою інфо.
3. SLA: refund processed within 7 business days.

**Edge cases:**
- Abuse (5+ refunds від one user across products) → flag for manual review.

**Технічні нотатки:**
- Support email automation через Front або Help Scout.

**Dependencies:** E8-S6.

---

#### E8-S9 — Restore purchase | P0 | 3 SP | S | medium risk

**Story:** Як мама, яка reinstall додатка, я хочу restore попередню підписку, щоб не платити знову.

**Критерії прийняття:**
1. У Login screen — кнопка *«Restore Purchase»*.
2. Натискання — RevenueCat `restorePurchases()` → sync subscription status.
3. Restored → success message *«Підписку відновлено»*.
4. Нічого не знайдено → *«Не знайдено активну підписку для цього Apple ID/Google account»*.

**Edge cases:**
- User має різні Apple IDs (личний vs work) — restore може не знайти original purchase.

**Технічні нотатки:**
- StoreKit / Google Play Billing підтримують restore без додаткового UI.

**Dependencies:** E8-S3, E8-S4.

---

#### E8-S10 — Promotional codes | P1 | 5 SP | M | low risk

**Story:** Як marketing, я хочу генерувати promo codes для influencer campaigns, щоб трекати ROI per influencer.

**Критерії прийняття:**
1. Admin panel створює promo codes: Code (string); Discount type: *«Free month»*, *«50% off 3 months»*, *«Free 14-day extended trial»*; Max uses; Expiry date.
2. User натискає *«Маю промокод»* в paywall (E8-S1) → input field.
3. Apply → перевіряє validity, applies discount, відображає updated price.
4. Code per user — 1 раз use, не accumulate.

**Edge cases:**
- Apple promo codes — обмежено 250/місяць per app (Apple limitation).
- Code expired → error message.

**Технічні нотатки:**
- App Store Connect Promo Codes для iOS.
- Custom logic для monoPay або direct codes.

**Dependencies:** Admin panel.

---

#### E8-S11 — Аналітика payment funnel | P0 | 3 SP | S | low risk

**Story:** Як product owner, я хочу трекати funnel from signup → trial → paid, щоб оптимізувати conversion.

**Критерії прийняття:**
1. PostHog events: `paywall_shown`; `trial_started` (з source: organic/influencer/paid); `trial_to_paid_converted`; `subscription_renewed`; `subscription_cancelled` (з reason); `refund_requested`.
2. Dashboard показує: Funnel conversion rates; LTV cohort analysis; Churn cohort analysis.
3. Доступ — only product owner + finance.

**Edge cases:**
- Anonymous users — track session-level events without PII.

**Технічні нотатки:**
- PostHog (self-hosted EU).
- Stripe-style funnel chart.

**Dependencies:** E8-S3, E8-S4, PostHog setup.

---

### EPIC E9 — Temperament Quiz

**Бізнес-мета:** на основі 8 питань визначити темпераментні теги дитини, які впливають на персоналізацію AI-порад (наприклад, *«твоя дитина sensitive і high-energy — це означає, що…»*).

**Метрики успіху:**
- ≥85% мам, які почали quiz, завершують його
- Медіанний час: ≤3 хвилини
- Quiz results впливають на ≥30% AI responses у перший тиждень

**Stories:** 5 | **SP:** ~25 | **Sprint:** part of S3

---

#### E9-S1 — 8 питань + scoring rubric | P0 | 8 SP | L | medium risk

**Story:** Як product owner, я хочу мати 8 валідних питань на основі NYLS temperament framework, щоб результат був meaningful.

**Критерії прийняття:**
1. 8 питань, кожне — multi-choice (3–4 опції):
   1. Як дитина реагує на нові ситуації? (slow-to-warm / easy-adaptation / intense reactions)
   2. Як ритм сну/їжі? (regular-routine / варіативний / chaotic)
   3. Рівень активності? (high-energy / moderate / низький)
   4. Реакція на гучні звуки? (sensitive / типова / не помічає)
   5. Як показує невдоволення? (intense-reactions / середньо / спокійно)
   6. Як довго утримує увагу на одній грі? (<5 хв / 5–15 хв / 15+ хв)
   7. Як реагує на нових людей? (sensitive / cautious / outgoing)
   8. Чи можна швидко відволікти від плачу? (easy-adaptation / середньо / складно)
2. Scoring: кожна відповідь contribute до одного або кількох tags.
3. Algorithm повертає 3–5 dominant tags (наприклад: `high-energy`, `sensitive`, `slow-to-warm`).
4. Документ `temperament_quiz_v1.json` у repo.

**Edge cases:**
- Conflicting answers (sensitive + outgoing) → choose strongest signal.

**Технічні нотатки:**
- JSON schema, scoring as weighted matrix.

**Dependencies:** Scientific Advisor (бажано Світлана Ройз).

---

#### E9-S2 — Quiz UI: 8 screens | P0 | 5 SP | M | low risk

**Story:** Як мама, я хочу проходити quiz швидко і з ілюстраціями, щоб відчувати, що це задумано як «знайомство», не тест.

**Критерії прийняття:**
1. Кожне питання — окремий screen.
2. Progress bar (*«3 з 8»*).
3. Питання + illustration + 3–4 chip-style answers.
4. *«Не знаю»* є option (= skip).
5. *«Назад»* — return to previous.
6. Smooth animation transitions.

**Edge cases:**
- ≥3 *«Не знаю»* → суворо менше tags (≤2), і AI знатиме що quiz incomplete.

**Технічні нотатки:**
- Custom transitions.

**Dependencies:** E9-S1.

---

#### E9-S3 — Result screen + опис тегів | P0 | 5 SP | M | low risk

**Story:** Як мама після quiz, я хочу побачити, що означає кожен tag для моєї дитини, щоб мати корисні insights.

**Критерії прийняття:**
1. Result screen:
   - Hero: *«Знайомство з Софією»*.
   - 3–5 tag-cards. Кожна: Tag icon + name (*«Чутлива душа»* = `sensitive`); 1–2 речення опису українською: *«Софія помічає більше деталей, аніж її однолітки. Це обдарованість, але робить її легко перевантажувано. Я підказуватиму, як працювати з цим.»*
   - Кнопка *«Зрозуміло, продовжити»* → AI welcome (E1-S10).
2. Tags збережено в `children.temperament_tags`.

**Edge cases:**
- Мама хоче retake → option в Profile.

**Технічні нотатки:**
- Static описи tags у файлі `temperament_descriptions_uk.json`.

**Dependencies:** E9-S1, E9-S2.

---

#### E9-S4 — Інтеграція tags в AI system prompt | P0 | 3 SP | S | low risk

**Story:** Як AI engineer, я хочу використовувати temperament tags в кожному AI-запиті, щоб поради були персоналізованими.

**Критерії прийняття:**
1. `temperament_tags` injected у Structured Child Profile (E3-S4).
2. System prompt has section: *«Темперамент дитини: high-energy, sensitive»*.
3. AI поради адаптуються (e.g., для sensitive — softer transitions, more predictability).

**Edge cases:**
- `temperament_tags` пустий → без personalization.

**Технічні нотатки:**
- Same flow as E3-S4.

**Dependencies:** E3-S4, E9-S3.

---

#### E9-S5 — Retake quiz | P1 | 2 SP | S | low risk

**Story:** Як мама через 6 місяців, я хочу retake quiz, щоб оновити profile (діти змінюються).

**Критерії прийняття:**
1. У Profile → *«Що Тяватяка знає»* → *«Темперамент»* → *«Переоцінити»*.
2. Re-takes quiz; new tags заміняють old.
3. AI prompt оновлено в next response.

**Edge cases:**
- Не recommend retake більше 1 раз на 90 днів.

**Технічні нотатки:**
- Прості UPDATE.

**Dependencies:** E9-S1, E9-S2, E9-S3.

---

### ~~EPIC E10 — Bilingual UA+EN Architecture~~ | **ENTIRE EPIC DEFERRED TO PHASE 3 (v1.2)**

> **🚫 Entire epic deferred to Phase 3 G1 (EN-launch) per DEC-PRD-019 / Option 1A.** MVP is UA-only with hardcoded Cyrillic strings in JSX — no `t('key')` indirection, no `en.json`, no language switcher, no CI check for hardcoded strings. The i18n refactor + EN content + language picker all become part of Phase 3 G1 (Poland/Czech/Baltics EN-launch). Trade-off accepted: ~1-2 weeks of refactor work when EN-launch comes, vs ~15 SP saved in S1 now.
>
> Story content preserved below as Phase 3 reference. **Removed from MVP sprint plan, removed from sprint-status.yaml.**

<details>
<summary>Story content (Phase 3 G1 reference — click to expand)</summary>

**Бізнес-мета:** з 1-го дня архітектура подвійно-мовна, щоб у Phase 3 ми могли launch EN-version в Польщі/Чехії без рефакторингу.

**Метрики успіху:**
- 100% UI strings проходять через i18n
- 0 hardcoded strings у code (CI check)
- Switch UA → EN < 1 секунди

**Stories:** 4 | **SP:** ~15 | **Sprint:** part of S1 + ongoing review

---

#### E10-S1 — i18n infrastructure setup | P0 | 5 SP | M | low risk

**Story:** Як інженер, я хочу мати правильний i18n setup, щоб додавати нові мови без рефакторингу.

**Критерії прийняття:**
1. `react-i18next` встановлено в RN app.
2. Resources files: `locales/uk.json`, `locales/en.json`.
3. Усі strings проходять через `t('key')`.
4. CI lint rule: detect hardcoded Cyrillic/Latin user-facing strings.
5. Date/time formats — через `i18next-formatter` (UA: дд.мм.рр; EN: mm/dd/yy).

**Edge cases:**
- Pluralization: UA має 3 форми (1 / few / many) — спеціальні rules.

**Технічні нотатки:**
- ICU MessageFormat для plurals.

**Dependencies:** Initial app setup.

---

#### E10-S2 — Backend i18n: response language detection | P0 | 3 SP | S | low risk

**Story:** Як backend engineer, я хочу detect requested language з кожного request, щоб AI відповідав правильно мовою.

**Критерії прийняття:**
1. Header `Accept-Language: uk` або `en` приймається в кожен API request.
2. Запис у user profile — `language: 'uk' | 'en'` default `uk`.
3. LLM prompt отримує instruction `Respond in {language}` based on user pref.
4. RAG content language-tagged; retrieved per language.

**Edge cases:**
- Мама пише UA але system language EN — language priority: user explicit choice > system.

**Технічні нотатки:**
- Fastify middleware для language extraction.

**Dependencies:** E2-S5.

---

#### E10-S3 — Контент-моделювання per language | P0 | 3 SP | S | medium risk

**Story:** Як контент-менеджер, я хочу мати окремі instances контенту per language, щоб UA RAG не мішало EN-користувачам і навпаки.

**Критерії прийняття:**
1. `knowledge_base` schema has `language` column.
2. `family_facts` зберігаються мовою, якою їх записала мама.
3. AI знає, на якій мові пам'ять — і відповідає відповідно.

**Edge cases:**
- Code-switching (UA + RU + EN) в межах одної conversation — LLM handles natively.

**Технічні нотатки:**
- Composite index `(user_id, language)` for retrieval.

**Dependencies:** E3-S8.

---

#### E10-S4 — Language switcher in Settings | P1 | 2 SP | S | low risk

**Story:** Як користувачка, я хочу змінити мову UI у будь-який момент, щоб не починати з нового аккаунту.

**Критерії прийняття:**
1. У Налаштуваннях — *«Мова»*: UA / EN radio.
2. При зміні — instant UI re-render.
3. Backend синхронізовано (`PATCH /api/v1/users/me`).
4. Старі повідомлення не перекладаються (бо вони вже were generated).

**Edge cases:**
- UI мова змінена → AI наступних повідомлень — нова мова.

**Технічні нотатки:**
- i18next `changeLanguage()`.

**Dependencies:** E10-S1, E10-S2.

</details>

---

## 7. Phase 2 Roadmap (post-MVP, weeks 17–28)

Phase 2 — розширення engagement і monetization-фічей після PMF-валідації MVP. Епіки описані high-level (повний user story breakdown буде створений після MVP-launch retrospective).

| # | Epic | One-line description | Effort | Sprints |
|---|------|-----------------------|--------|---------|
| **F1** | Voice Input + TTS Output | Голосовий ввід (Whisper UA) + TTS (Eleven Labs / Google TTS UA) у chat | ~40 SP | 2 |
| **F2** | Co-parent Invite | Запросити партнера/бабусю у read-only або limited-write режимі (Joy Family Circle pattern) | ~50 SP | 3 |
| **F3** | Sleep Tracker (мінімальний) | Quick-log + visualization + AI integration + sleep regression detection + Huckleberry CSV import | ~35 SP | 2 |
| **F4** | Templates Library | Generate-then-edit для family-conflict, partner-communication, doctor-message scenarios | ~30 SP | 2 |
| **F5** | Content Feed (tag-based) | Stream evidence-based articles з tag-based filtering + admin content management | ~40 SP | 2 |
| **F6** | Smart Push Notifications (age-based) | Anticipatory push per age/concern + ML send-time optimization | ~25 SP | 1.5 |
| **F7** | Anonymous Q&A (lite) | Submit → expert-curated відповідь у 24 год + public anonymized Q&A library | ~50 SP | 3 |
| **F8** | B2B Mode (HR-portal) | HR-portal: invite, SSO (Google Workspace / Microsoft 365), anonymized HR-dashboard, annual billing, whitelabel-light | ~80 SP | 4 |

**Phase 2 total:** ~350 SP, ~20 sprint-weeks.

---

## 8. Phase 3 Roadmap (weeks 29–52, 2027)

| # | Epic | One-line description | Effort | Quarter |
|---|------|-----------------------|--------|---------|
| **G1** | EN Launch (Poland/Czech/Baltics) | Localization audit + country-specific resources + EN content team + EN App Store/Play listings + PLN/CZK/EUR pricing | ~70 SP | Q1 2027 |
| **G2** | Pediatrician Marketplace | Doctor directory + booking (calendar) + video consult (Daily.co/Twilio) + payment splits 90/10 + AI handoff with summaries | ~120 SP | Q2 2027 |
| **G3** | Telehealth-light (Psychology) | 30-хв сесія з психологом за фіксовану ціну (300 грн), аналогічно G2 + escalation flow from red-flag detection | ~100 SP | Q3 2027 |
| **G4** | Milestone Tracking Expansion | Milestones bank (AAP/UA pediatric, 6–24 міс) + check-in flow + red-flag patterns + visualization + export для педіатра | ~60 SP | Q3 2027 |
| **G5** | Family Journal / Timeline | Timeline UI + photo upload (E2EE) + AI summaries + share з grandparents + PDF export (premium upsell $7-10/міс) | ~70 SP | Q4 2027 |
| **G6** | Дія / Helsi API Integration | Partnership negotiations (МОЗ, Мінцифри) + Helsi OAuth + vaccinations import + AI reminders pre-vaccination | ~50 SP | Q4 2027 |

**Phase 3 total:** ~470 SP, ~24 weeks (heavily dependent on partner cooperation для G6).

---

## 9. Cross-cutting Story Patterns

Patterns, що повторюються у MVP-stories — engineers повинні знати з самого початку.

### 9.1 Дані та схема

- **Документи в repo** як source of truth: `red_flag_categories.md`, `red_flag_keywords.yaml`, `resources.yaml`, `epds_uk_v1.json`, `temperament_quiz_v1.json`, `temperament_descriptions_uk.json`, `welcome_message_v1` prompt, `prompt_v1.0.txt`. Версіонуються, immutable після release.
- **Embeddings:** OpenAI `text-embedding-3-small` (1536 dim) для `family_facts` + `knowledge_base`. Cosine similarity через pgvector HNSW (`m=16, ef_construction=64`).
- **Idempotency:** Кожен повідомлення-create endpoint приймає `client_message_id: uuid` для дедуплікації.
- **Soft delete + hard delete:** Sensitive entities (`conversations`, `messages`) — soft delete (`deleted_at`) → cron hard delete після 30 днів. Account deletion — grace period 7 днів.

### 9.2 LLM stack

- **Primary:** Gemini 2.5 Flash (`europe-west1`, streaming, temp 0.7, max 800 tokens, BLOCK_NONE medical / BLOCK_HIGH harassment).
- **Fallback:** GPT-4o-mini (same params, circuit breaker через opossum).
- **Classifier (red-flag):** Claude Haiku 4.5 (precision > швидкість). Окремий API key + secure analytics.
- **Extraction worker (memory):** Claude Haiku 4.5 (JSON output, batched embeddings 20 facts at a time, BullMQ concurrency 5).
- **Summary (post-conversation):** Static-style LLM call з `temperature: 0.3`.

### 9.3 SSE-streaming contract

Стандартні events: `message_created`, `ai_typing`, `ai_chunk`, `ai_complete`, `red_flag_triggered`. Throttle UI updates кожні 50ms.

### 9.4 Analytics events (PostHog, self-hosted EU)

Кожна story DoD вимагає додавання events per §14.3: auth/onboarding (`signup_completed`, `onboarding_started/completed`), chat (`message_sent`, `llm_call`, `llm_fallback_triggered`), safety (`red_flag_triggered`, `escalation_shown`, `resource_clicked`), engagement (`checkin_completed`, `streak_milestone`), monetization (`paywall_shown`, `trial_started`, `trial_to_paid_converted`, `subscription_cancelled`, `refund_requested`), memory (`fact_extracted`, `memory_retrieval_latency`).

### 9.5 Error tone / copy

- Без капс-локу, без шейминга, без «You broke your streak»-style language (§12.4 anti-patterns).
- Failure copy: *«Тяватяка зараз перевантажена, спробуй за хвилину»*; *«Перевір інтернет»*; *«Не надіслано, торкнись щоб повторити»*.

### 9.6 Privacy / Safety overrides

- **Crisis override:** Free Tier message limit waived for 24h після crisis event.
- **Anonymous Mode:** `is_anonymous` conversation flag + masked user_id у logs + hard delete після 24h + family memory НЕ updated.
- **Red-flag mode:** `RED_FLAG_MODE: TRUE` injected у наступні N turns; забороняє leading questions, deep-dive into trauma.

### 9.7 i18n discipline

- 100% UI strings через `t('key')`. CI lint detect hardcoded Cyrillic/Latin user-facing strings → deploy blocked.
- ICU MessageFormat для UA-plurals (1 / few / many).
- Backend: `Accept-Language` header + per-language RAG retrieval.

### 9.8 Rate-limits та throttles

| Дія | Limit |
|-----|-------|
| OTP requests per email | 3/година |
| OTP requests per IP | 10/година |
| AI messages per user | 100/година |
| Lock-account email | 3/добу |
| Free Tier AI messages | 5/тиждень (rolling 7-day) |
| Free Tier EPDS | 1/місяць |
| EPDS suggestion | not more than 1 раз/7 днів |
| Data export | 2 раз/24 год |

---

## 10. Known Gaps & Open Questions

Розділ для PM-readiness review. Stories або dependencies, які заслуговують уваги перед стартом sprint planning.

### 10.1 Unfilled или під-specified stories

- **E1-S9 (Temperament quiz, onboarding leg)** — навмисно «коротка», бо повна реалізація в E9. Engineers повинні зрозуміти, що це posting-only stub story в onboarding flow.
- **E5-S7 (Optional partner/family questions)** — позначена P2 але в PRD сама story описана як «Як мама в Phase 2, я хочу…» — формулювання суперечить P2-MVP позиціонуванню. Рекомендація: явно перенести до Phase 2 або переписати story як MVP-only feature.
- **E2-S13 (AI-summary)** — P2, але є forward dependency від E3 (memory) і E2-S9 (history). Якщо summary cut з MVP, у E2-S9 списку conversations не буде title — потрібен fallback (наприклад, перші 30 chars першого повідомлення мами).
- **E4-S1** acceptance criteria згадує категорію `historical_disclosure` в edge cases, але вона не включена у 4-категорійну дефініцію. Рекомендація: PM має або додати її як 5-ту категорію, або уточнити, що це modifier на існуючі категорії.

### 10.2 Dependencies які мають бути готові ДО початку MVP-розробки

| Dependency | Story | Risk |
|------------|-------|------|
| Scientific Advisory Board contracts (Ройз, Лутська, Гаврилюк) | E2-S5, E4-S1/2/4/9, E6-S1, E7-S2 | **Blocker для S4**. Якщо до S4 не підписано — E4, E6, E7 не можуть закінчитися DoD (Scientific Advisor sign-off required). |
| Komarovsky content licensing (legal review) | E3-S8 | Може заблокувати весь RAG-stack. Backup: тільки МОЗ + UNICEF + Ройз/Лутська. |
| monoPay merchant account + legal review | E8-S5 | Apple/Google policy ризик; PRD саме допускає deferral до Phase 2. |
| Apple Developer + App Store Connect setup | E8-S3 | Має бути в S0 (typical 2-week setup). |
| Google Cloud + Gemini API region `europe-west1` | E2-S6 | S0 setup. |
| Apple/Google promo codes setup | E8-S10 | Apple ліміт 250/місяць — обмежує influencer scale. |
| Anthropic API key + rate-limit allocation | E3-S2, E4-S3 | Низький ризик, але має бути в S0. |
| Posmontier 2010 UA EPDS validation reference | E6-S1 | Без цього — Scientific Advisor може не sign-off. |

### 10.3 Sprint plan vs. story dependency inconsistencies

- **E1-S10 (Aha-екран, S1)** depends on **E2 (chat infrastructure) + E3 (memory base context)** — обидва планіровані для S2 і S3. Це **forward dependency** — потребує або (a) перенесення E1-S10 у S2/S3, або (b) stub-version Aha-екрана у S1 з реальним AI-attach у S2.
- **E5-S5 (Auto-detect mood → suggest EPDS, S5)** depends on **E6**, який запланований для S4. Окей по порядку, але треба переконатися, що EPDS flow повністю запущений до старту S5.
- **E6-S3 (EPDS результат)** depends on **E4 (escalation)** для question #10 trigger. E4 і E6 паралельно у S4 — потрібен tight coordination.
- **E8-S2 (Free Tier limits)** depends на **E2, E5, E6, E7** — усі ці епіки мають бути готові ДО S5. По sprint-plan це ok (E2/E3 у S2-S3, E4/E6/E7 у S4), але якщо E4 slip → E8-S2 також slip.
- **E3-S8 (RAG sources, 13 SP)** — найбільша по розміру story у MVP, depends on legal review (Komarovsky) + Scientific Advisory partnerships. Запланована paralleled з S2-S3 але має highest external-dependency risk.

### 10.4 «P0 must-have for launch» — scope-questionable items

Перелік P0-stories, які можна було б передивитися як P1 для скорочення scope:

- **E2-S13 (AI summary)** — наразі P2, але якщо не входить у MVP — у E2-S9 list of conversations не буде title. Або уточнити fallback, або поднять до P1.
- **E5-S7 (Optional partner/family question)** — P2, але формулювання «Як мама в Phase 2» суперечливо. Прибрати або переформулювати.
- **E4-S11 (Email follow-up з ресурсами)** — P1, але critical для retention після escalation. Розглянути підняття до P0.
- **E8-S10 (Promo codes)** — P1, але critical для influencer launch партнерств (DoD для MVP launch вимагає 2-3 influencer-партнерств). Розглянути підняття до P0.
- **E7-S4 (Post-alarm calm-down)** — P1, але це найцінніша частина air-alarm UX (не просто tactical advice, а recovery). Розглянути P0.
- **E7-S5 (Resources for repeated trauma)** — explicitly «Phase 2 ready» але позначений P1 для MVP. Уточнити.

### 10.5 Інші open questions

- **«Out-of-target-age» path (E1-S6):** користувачка з дитиною <6 або >24 міс продовжує — як AI має себе вести? PRD згадує `out_of_target_age` flag, але немає AI behavior spec для цього flag.
- **«ВПО» (Маша persona) timezone:** як визначається local time для push (E5-S2) якщо мама-переселенка в Польщі з UA-телефоном? PRD каже «локальний час», але не уточнює — пристрій-локальний чи UA-default.
- **Receipt validation server-side (E8-S3):** PRD згадує RevenueCat, але не специфікує fallback якщо RevenueCat недоступний (наприклад, дім-rolled receipt validation).
- **`children` table multi-child support:** E1-S6 каже «MVP підтримка тільки одного активного профілю, але архітектура — many». UI/UX для switching child profile НЕ описаний — або клопіт-проблема Phase 2, або потрібен MVP-stub.
- **Date input range** в E1-S6: «не раніше 5 років тому» суперечить «дитина 6–24 місяців». Якщо за чек-боксом ОК для out-of-target-age, але треба синхронізувати date picker max-range з out-of-target-age policy.

---

## Кінець документа
