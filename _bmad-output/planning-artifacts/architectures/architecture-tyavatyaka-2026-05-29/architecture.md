---
title: "Тяватяка (tyavatyaka) — Architecture"
project: tyavatyaka
version: "1.1"
status: refined-via-readiness-check
created: 2026-05-29
updated: 2026-05-29
language: uk
source: "Extracted from prd.md v1.0 §5, §10, §11, §13, §15"
revision_notes:
  - "v1.1 (2026-05-29) — closes critical findings C1–C6 from implementation-readiness-report-2026-05-29.md. Added §2.3 (thin web surface), §5.4 (Memory CRUD), §5.5 (suggested_replies SSE event), §6.8 (Air-Alarm dedicated path), §6.9 (per-user timezone), §7.9 (Anonymous Mode lifecycle). Air-Alarm row added to §6.1 budgets."
---

# Архітектура — Тяватяка

## 1. Огляд

**Тяватяка** — це AI-копілот для українських мам із дітьми 6–24 місяців. З технологічної точки зору це класична mobile-first SaaS-система з LLM-ядром:

- **Клієнт:** нативний mobile-додаток для iOS/Android, побудований на React Native (Expo).
- **Бекенд:** монолітний API Gateway на Node.js + Fastify, який маршрутизує запити до набору доменних сервісів (AI, Memory, Red-Flag, Payment, Notification, Content, Analytics).
- **AI-ядро:** мульти-провайдерна LLM-стратегія (Gemini 2.5 Flash як primary, GPT-4o-mini як fallback, Claude Haiku 4.5 як safety-класифікатор).
- **Стан:** PostgreSQL із розширенням pgvector як єдина база і для транзакційних даних, і для embeddings (RAG + family memory).
- **Інфраструктура:** AWS Frankfurt (eu-central-1), ECS Fargate, керована через Terraform.

Ключові архітектурні обмеження, які диктують решту рішень:

1. **EU data residency** як hard requirement (GDPR + частина target audience — діаспора в EU).
2. **War-resilience operational posture** — команда розподілена (Київ + Львів + Польща), потрібно витримувати блекаути.
3. **Mental-health context** — додаток працює з sensitive personal data, потрібна підвищена безпека, audit-only escalation schema, безпекові класифікатори в реальному часі.
4. **Mobile-first, offline-tolerant** — read-only доступ до останніх 50 розмов та queued message sending мають працювати без мережі.
5. **Економічна модель** — підписка 99 грн/міс, відповідно прайс LLM-викликів критичний; вибір моделей і кешування — частина архітектурної відповідальності.
6. **Multi-LLM з автоматичним failover** — жоден провайдер не може бути single point of failure для core розмовного функціоналу.

---

## 2. High-Level Architecture

### 2.1 Системна діаграма (verbatim з §5.1)

```
┌─────────────────────────────────────────────────────────────────────┐
│                       Mobile App (React Native)                      │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────┐ │
│  │ Onboarding  │  │ AI Chat UI   │  │ Daily Check  │  │ Profile  │ │
│  └─────────────┘  └──────────────┘  └──────────────┘  └──────────┘ │
└────────────┬────────────────────────┬──────────────────┬───────────┘
             │ HTTPS/TLS 1.3          │                  │
             ▼                        ▼                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     API Gateway (Node.js + Fastify)                  │
│   Auth (JWT) │ Rate-limit │ i18n header │ Anonymous-mode flag       │
└────────┬─────────┬─────────┬─────────┬──────────┬───────────────────┘
         │         │         │         │          │
         ▼         ▼         ▼         ▼          ▼
   ┌────────┐ ┌────────┐ ┌───────┐ ┌────────┐ ┌──────────────┐
   │  AI    │ │ Memory │ │Red-Fl.│ │Payment │ │  Notification│
   │Service │ │Service │ │Service│ │Service │ │  Service     │
   └───┬────┘ └───┬────┘ └───┬───┘ └───┬────┘ └──────┬───────┘
       │          │          │         │              │
       │          ▼          │         ▼              ▼
       │      ┌─────────┐    │     ┌────────┐    ┌────────┐
       │      │pgvector │    │     │mono+   │    │  FCM   │
       │      │PostgreSQL    │     │RevenueCat   │  APNs  │
       │      └─────────┘    │     └────────┘    └────────┘
       │                     │
       ▼                     ▼
   ┌────────────┐      ┌──────────┐
   │ Gemini 2.5 │      │ Claude   │
   │ Flash      │      │ Haiku 4.5│
   │ (primary)  │      │ classifier
   └────────────┘      └──────────┘
       │
       ▼ fallback
   ┌────────────┐
   │ GPT-4o-mini│
   └────────────┘
```

### 2.2 Наратив

- **Mobile App** — основний канал доступу для користувачок у MVP. Повноцінний web app не передбачений; обмежений набір web-surfaces (landing, legal, account-lock) існує — див. §2.3.
- **API Gateway** — точка входу для всіх клієнтських викликів. Відповідає за автентифікацію (JWT + refresh), rate-limiting, i18n-маршрутизацію, перевірку anonymous-mode flag.
- **Доменні сервіси** — наразі логічно розділені модулі всередині того ж Node.js-моноліту (per §13.4 ECS Fargate розгортає `api-gateway` і `workers` як два сервіси); фізичне виокремлення в окремі сервіси відкладено до Phase 2/3 (див. §13).
- **PostgreSQL + pgvector** — основне сховище: транзакційні дані (users, children, messages, subscriptions) та векторні дані (family_facts, knowledge_base) живуть в одній БД, без окремої векторної БД на кшталт Pinecone.
- **LLM-шар** — Gemini 2.5 Flash primary, GPT-4o-mini fallback (автоматичний switch при 5-секундному простої), Claude Haiku 4.5 у ролі окремого safety-класифікатора для red-flag.
- **Зовнішні платежі** — RevenueCat абстрагує Apple App Store та Google Play; monoPay як прямий UA-провайдер передбачений але defer до Phase 2 через ризик Apple/Google policy violations (див. R8).
- **Push** — FCM (Android) + APNs (iOS); власний Notification Service керує scheduling та copy-generation.

### 2.3 Web surface in MVP — thin scope (NEW v1.1 — закриває C6)

§2.2 каже «повноцінний web app не передбачений», але PRD має конкретні вимоги до web-сторінок у MVP:

1. **E1-S11** — `tyavatyaka.com/account/lock` (remote device lock flow).
2. **§11.6 Apple Guideline 1.4.1** — Privacy Policy і Terms of Service мають бути публічно accessible через web (in-app WebView завантажує ці сторінки).
3. **Marketing landing page** — §2.3 PRD згадує як requirement для customer acquisition.
4. **§7.6 Mobile-store** — медичні disclaimers потребують публічного web-host.

**Architectural реалія для MVP:**

| Surface | Stack | Owner | Notes |
|---|---|---|---|
| `tyavatyaka.com` (landing) | Static (Astro або Next.js exported), CloudFront | Marketing | Pre-launch, окремий repo, мінімальний deployment |
| `tyavatyaka.com/legal/*` (terms, privacy) | Same static site | Legal | Versioned URLs (`/legal/terms?v=1.0`) для сlinka з in-app WebView |
| `tyavatyaka.com/account/lock` | Same static site + 1 backend endpoint | Backend | Form posts на `POST /api/v1/auth/lock-by-email` (new endpoint) |

**Що НЕ входить у MVP web-surface:**
- Web-chat (chat-UI лише через mobile).
- Web account dashboard.
- Web payment / subscription management.
- Web onboarding.

**Implementation note:** static site використовує той самий CloudFront distribution, що і §8.1. Account-lock form posts до існуючого backend через новий endpoint `POST /api/v1/auth/lock-by-email`.

**Migration path до Phase 2 web app:** rich web client (повноцінний chat + dashboard) залишається відкладеним до Phase 2 per original architecture decision; MVP web — лише `static landing + legal pages + lock form`.

---

## 3. Data Flow

### 3.1 Типова AI-розмова (з §5.2)

1. Мама пише повідомлення → React Native chat screen.
2. `POST /api/v1/chat/message` з JWT, `conversation_id`, `message_text`.
3. API Gateway → Rate-limit check → Anonymous-mode flag check.
4. **Memory Service** (паралельно): fetch top-5 atomic facts + structured child profile + last 20 turns.
5. **Red-Flag Service** (паралельно): rule-based keyword scan (< 50 ms).
6. **AI Service**: композиція `system_prompt + RAG-retrieved content + memory + message` → Gemini 2.5 Flash.
7. Якщо спрацював rule-based red-flag OR відповідь LLM містить crisis-markers → Claude Haiku 4.5 classifier (second opinion) → якщо confirmed → escalation block injected у відповідь.
8. Відповідь стримиться клієнту через SSE.
9. Async: Memory Service витягує нові atomic facts з розмови → upsert у pgvector.

### 3.2 Інші характерні потоки

- **Onboarding + child profile creation** — синхронний REST flow (`POST /api/v1/children`), потім quiz, потім перший AI-привіт через welcome-message generation.
- **Daily check-in** — `POST /api/v1/checkins`, мінімальний REST без LLM-виклику; настрій агрегується для тижневих/місячних insights.
- **EPDS screening** — `POST /api/v1/epds/results` з повним JSONB відповідей; якщо `q10_score > 0` (self-harm) → негайний escalation flow через Red-Flag Service.
- **Subscription lifecycle** — RevenueCat webhook → `POST /api/v1/subscriptions/webhook` (підписаний) → Payment Service оновлює `subscriptions` table і `users.is_subscriber`.
- **GDPR data export (Art. 20)** — `POST /api/v1/users/me/export` повертає `job_id`; BullMQ worker генерує архів і вивантажує в S3, посилання надсилається email.
- **GDPR right to be forgotten (Art. 17)** — `POST /api/v1/users/me/delete` → grace period → каскадне видалення per E2-S10 / E3-S9.

---

## 4. Module Breakdown

### 4.1 Логічні модулі (з §5.3)

| Модуль | Відповідальність | Technology |
|---|---|---|
| Mobile App | UI/UX, push, local cache | React Native (Expo SDK 51), TypeScript |
| API Gateway | Routing, auth, rate-limit | Node.js 20, Fastify, JWT |
| AI Service | Prompt composition, LLM calls, streaming | Node.js + Gemini SDK + OpenAI SDK + Anthropic SDK |
| Memory Service | Family memory CRUD, embedding, retrieval | Node.js + pgvector + OpenAI text-embedding-3-small |
| Red-Flag Service | Hybrid detection: rule + LLM classifier | Node.js + Anthropic SDK |
| Payment Service | Subscription lifecycle, webhooks | Node.js + RevenueCat + monoPay API |
| Notification Service | Push scheduling, copy generation | Node.js + FCM + APNs |
| Content Service | RAG content management, embeddings | Node.js + pgvector |
| Analytics Service | Event tracking, funnels | PostHog (self-hosted EU) |
| Admin Panel | Content moderation, user support, red-flag audit | Retool (self-hosted) |

### 4.2 Per-module зони відповідальності

**Mobile App**
- iOS 15+ і Android 10+; iPad та Wear OS / watchOS — НЕ підтримуються.
- Local storage: Expo SQLite (≤100 MB) + 50 MB media кеш.
- State: Zustand 4.x.
- Offline-first для останніх 50 розмов; queued sending з auto-sync (E2-S14).

**API Gateway**
- Stateless Fastify-сервіс; horizontal scaling через ECS Fargate (2–10 інстансів).
- Rate limits: 100 msg/hour per user для chat, 10/hour для auth.
- i18n header читає `Accept-Language`, маршрутизує копії та контент.
- Anonymous-mode flag — per-conversation, передається в AI Service для відключення збереження family memory.

**AI Service**
- Композиція system_prompt + RAG chunks + family memory + last 20 turns.
- Стрімінг через Server-Sent Events.
- Failover: Gemini → GPT-4o-mini (≤5 с rule-of-thumb, per NFR §10.3).
- Інтегрує prompt caching (Anthropic) для зменшення costs (mitigation R19).

**Memory Service**
- Atomic-facts модель: вилучення фактів з розмови → embedding (OpenAI text-embedding-3-small, 1536 dim) → upsert у `family_facts` (HNSW index).
- Retrieval — top-5 фактів за категоріями (sleep, feeding, milestones тощо) + structured child profile.
- Реалізує GDPR Art. 17 (видалення фактів та повного memory) та Art. 20 (експорт).

**Red-Flag Service**
- Layer 1: rule-based keyword scan (< 50 ms, p95 target).
- Layer 2: Claude Haiku 4.5 classifier (p95 ≤ 800 ms).
- При confirmed flag → injection escalation-block у відповідь + запис у `escalations` (audit-only schema, hashed user_id).
- Quality bars: precision ≥ 90 %, recall ≥ 75 % (E4-S9 regression dataset).

**Payment Service**
- RevenueCat як primary abstraction (Apple+Google).
- monoPay — defer до Phase 2 (R8 — risk policy violations).
- Webhooks з підписом; sync у `subscriptions` table; trigger refunds (E8-S8).

**Notification Service**
- FCM (Android) + APNs (iOS).
- Marketing push — потребує opt-in (Закон «Про телекомунікації»).
- Transactional push (red-flag escalation, payment events) — без opt-in.

**Content Service**
- Управління RAG-контентом: UNICEF, МОЗ, Ройз, Лутська, EPDS, (Komarovsky — під ризиком licensing, R12).
- Quarterly refresh + user-reports loop (mitigation R17).
- Embeddings зберігаються у `knowledge_base.embedding` (HNSW vector_cosine_ops).

**Analytics Service**
- PostHog self-hosted на окремому ECS-кластері в тій самій EU-region.
- Подієва схема — див. §9.

**Admin Panel (Retool, self-hosted)**
- Content moderation, user support, red-flag audit, scientific-advisor review queue.

---

## 5. Tech Stack

### 5.1 Повний стек (verbatim з §13.1)

**Client** (v1.2 — implementation-time SDK bump per DEC-PRD-022, 2026-05-31)

| Layer | Choice | Версія | Обґрунтування |
|---|---|---|---|
| Mobile | React Native (Expo) | **SDK 56** (was SDK 51 in original arch) | Cross-platform, JavaScript talent в UA, фаст iteration. **SDK 51 була EOL у 2026** — bumped to current stable per DEC-PRD-022. |
| React | 19.x | bundled with Expo SDK 56 | Concurrent rendering default. |
| React Native | 0.85.x | bundled with Expo SDK 56 | New Architecture (Bridgeless mode) default. |
| TypeScript | 6.0.x | dev-dep installed with Expo template | Forward compat — `target: ES2022` baseline. |
| State management | Zustand | 4.x | Простіше за Redux, TypeScript-friendly. React-19-compatible. |
| Local DB | Expo SQLite | 15.x (bundled with SDK 56) | Offline-first, query performance. |

**Backend**

| Layer | Choice | Версія | Обґрунтування |
|---|---|---|---|
| API | Node.js + Fastify | Node 20 LTS + Fastify 4.x | Performance, ecosystem, TypeScript |
| Auth | JWT + refresh tokens | — | Standard, простий refresh logic |
| Cache | Redis | 7.x | Sessions, rate-limit, job queue |
| Job queue | BullMQ | 5.x | Redis-based, simple |

**Data**

| Layer | Choice | Версія | Обґрунтування |
|---|---|---|---|
| Database | PostgreSQL | 16.x | pgvector, JSONB, mature |
| Vector DB | pgvector extension | 0.7+ | Cheaper than Pinecone, same Postgres |

**AI**

| Layer | Choice | Версія | Обґрунтування |
|---|---|---|---|
| LLM primary | Gemini 2.5 Flash | API | Best UA quality, good price ($0.30 / $2.50 per 1M tokens) |
| LLM fallback | GPT-4o-mini | API | Good quality, cheap ($0.15 / $0.60) |
| LLM classifier | Claude Haiku 4.5 | API | Precision for red-flag ($1 / $5) |
| Embeddings | OpenAI text-embedding-3-small | API | $0.02 per 1M tokens, 1536 dimensions |

**Third-party**

| Layer | Choice | Версія | Обґрунтування |
|---|---|---|---|
| Subscriptions | RevenueCat | SDK | Apple+Google abstraction |
| UA payments | monoPay | API | UA-specific, direct (Phase 2) |
| Push | FCM + APNs | — | Standard |
| Email | SendGrid (EU) | API | UA-friendly, EU residency |

**Observability**

| Layer | Choice | Версія | Обґрунтування |
|---|---|---|---|
| Analytics | PostHog (self-hosted) | EU | Privacy-first, full-control |
| Error tracking | Sentry (EU region) | — | Standard |
| APM | Datadog | — | All-in-one observability |

**Infra**

| Layer | Choice | Версія | Обґрунтування |
|---|---|---|---|
| Cloud | AWS Frankfurt (eu-central-1) | — | GDPR EU residency |
| Container | Docker + ECS Fargate | — | Managed, scalable |
| IaC | Terraform | 1.7+ | Infrastructure as code |
| CI/CD | GitHub Actions | — | UA-team familiar |
| Repo | GitHub (private) | — | Standard |
| Admin panel | Retool (self-hosted) | — | Faster than building |

### 5.2 Database schema (core tables)

Повна DDL у §13.2 PRD. Ключові спостереження для архітектури:

- Усі основні сутності мають `deleted_at TIMESTAMP` для soft-delete + grace-period видалення (GDPR Art. 17).
- `user_consents` — окрема таблиця як audit-trail для GDPR (versioned consent, IP, User-Agent).
- `messages.client_message_id UUID` — для ідемпотентності повторів від клієнта.
- `family_facts.embedding VECTOR(1536)` з HNSW index (`vector_cosine_ops`); `superseded_by` дозволяє реалізувати оновлення фактів без втрати історії.
- `knowledge_base.embedding VECTOR(1536)` — те ж саме індексування, окрема таблиця для RAG-контенту.
- `escalations` — secure schema, audit-only access; `user_id_hash VARCHAR(64)` (хешований), не FK на `users(id)`, щоб обмежити поверхню витоку sensitive crisis data.
- `epds_results.q10_score` — окреме поле для self-harm запитання, дозволяє швидкий index-driven trigger.

### 5.3 API контракти

Повний список endpoints у §13.3 PRD. Архітектурні нотатки:

- Версія API закодована у шляху (`/api/v1/...`).
- AI message endpoint повертає **SSE stream**, не звичайний JSON.
- Експорт даних і видалення акаунта — асинхронні (`202 Accepted` + `job_id` / `grace_until`).
- Subscription webhook використовує `revenuecat-sig` header для перевірки підпису.
- Resources endpoint (`/api/v1/resources/crisis`) — публічний, не потребує auth (доступ у crisis-режимі без логіну).

### 5.4 Memory CRUD API surface (NEW v1.1 — закриває C1)

User-facing Memory UI (E3-S5) — головний диференціатор vs ChatGPT — потребує явних REST endpoints. AI Service вже використовує internal Memory Service для retrieval; ці endpoints дають мамі доступ для перегляду / корекції / видалення atomic facts.

| Method | Endpoint | Purpose | Returns |
|---|---|---|---|
| `GET` | `/api/v1/memory/facts` | List atomic facts для current user з пагінацією і фільтрацією за категорією | `{ items: AtomicFact[], cursor: string \| null }` |
| `GET` | `/api/v1/memory/facts/{id}` | Single fact detail з історією (`superseded_by` chain) | `AtomicFact & { history: AtomicFact[] }` |
| `PATCH` | `/api/v1/memory/facts/{id}` | Edit fact text або category; створює нову версію через `superseded_by` | `AtomicFact (updated)` |
| `DELETE` | `/api/v1/memory/facts/{id}` | Soft-delete з 24-hour undo window (`deleted_at` set); hard-delete через cron | `204 No Content` |
| `DELETE` | `/api/v1/memory/facts/all` | Wipe all family memory (GDPR Art. 17 partial) — confirmation token required | `202 Accepted + job_id` |

**Query parameters для list:**

- `category` (sleep, feeding, behavior, speech, temperament, health, relationship, mama_mental, war) — multi-value
- `since` (ISO 8601 timestamp) — facts створені після
- `limit` (default 50, max 100)
- `cursor` (opaque pagination)
- `include_superseded` (bool, default false) — show updated / replaced facts

**Authorization:** JWT required. Facts scoped до `user_id` поточної JWT. Cross-user access → 403 завжди.

**Rate limits:** 100 read / min, 30 write / min per user (rate-limit-tier `memory-crud`).

**Soft-delete TTL:** 24 hours для restore (UNDO у Memory UI); cron в Memory Service hard-deletes facts де `deleted_at < NOW() - INTERVAL '24 hours'`.

**Audit:** усі PATCH / DELETE логуються у `memory_audit_log` table (`fact_id`, `action`, `before_text`, `after_text`, `timestamp`, `source: 'user' | 'system'`).

**Eventing:** PostHog events `memory_viewed`, `memory_fact_edited`, `memory_fact_deleted`, `memory_wiped` (вже декларовані у §9.4) генеруються тут.

---

### 5.5 AI response contract — `suggested_replies` (NEW v1.1 — закриває C5)

Mobile chat UI (E2-S11) показує quick-reply chips після AI-відповіді (наприклад, після welcome message: `["Розкажу про сон", "Як я почуваюсь", "Просто розглядаю"]`). Архітектурне рішення: chips генерує AI Service як частина response payload, **НЕ** client-side static.

**Розширення SSE response schema:**

AI message endpoint (`POST /api/v1/conversations/{conversation_id}/messages`) повертає Server-Sent Events stream. Кожне SSE message має `event` тип:

| Event type | Payload | Коли |
|---|---|---|
| `token` | `{ text: string }` | Кожен токен (existing) |
| `done` | `{ message_id, total_tokens, latency_ms, provider, fallback_used }` | Завершення response (existing) |
| `red_flag` | `{ escalation_block_html, resources }` | Якщо red-flag confirmed (existing) |
| **`suggested_replies`** | `{ suggestions: string[] }` (1–4 items, кожен 2–30 chars UA) | **NEW — emit після `done` event, ОПЦІОНАЛЬНО** |

**Generation logic у AI Service:**

- При composition AI prompt додається instruction: *«Після основної відповіді, на новому рядку, додай JSON-блок `{{SUGGESTED_REPLIES: ["...", "...", "..."]}}` з 0–3 короткими follow-up phrases (2–30 символів кожна, українською), які мама може натиснути замість набирання. Якщо контекст серйозний (red-flag, EPDS escalation, air-alarm) — НЕ додавай suggestions.»*
- Streaming parser у AI Service strip-ає JSON-блок з основного response stream і emit-ить окремий `suggested_replies` event.
- Якщо LLM не повертає блок (or повернув malformed JSON) → empty event `{ suggestions: [] }`.

**Behavior guardrails — НЕ генерувати suggestions при:**

- `red_flag` confirmed
- air-alarm mode (E7)
- EPDS result screen (E6-S3)
- перші 2 повідомлення у sensitive topics (`anonymous` mode)

**Static fallback list для welcome message (E1-S10):** `["Розкажу про сон", "Як я почуваюсь", "Просто розглядаю"]` — використовується ЗАМІСТЬ LLM-generated suggestions для першої відповіді.

**Cost note:** LLM-generated suggestions додають приблизно 5–10% output tokens per response. Trade-off проти client-side static — контекстуально релевантні chips виграють у engagement metrics (E2 «≥75% розмов мають ≥3 turns»).

**Client behavior:**

- Mobile UI рендерить chips, коли `suggested_replies` event прибуває (після `done`).
- При натисканні chip — chip-text стає user's next message (як full message send).
- Chips зникають при наступному message-send або після 30 секунд (whichever first).

---

## 6. Cross-cutting NFRs (Architecture-relevant)

### 6.1 Performance budgets (з §10.1)

| Метрика | Target | Measurement |
|---|---|---|
| App cold start (iOS) | ≤ 2 секунди до Welcome/Main | Firebase Performance |
| App cold start (Android) | ≤ 2.5 секунди | Firebase Performance |
| Time to first AI token | p95 ≤ 3.5 секунди, p99 ≤ 6 секунд | Custom telemetry |
| Full AI response | p95 ≤ 8 секунд | Custom telemetry |
| Memory retrieval | p95 ≤ 300 ms | Custom telemetry |
| Red-flag classifier | p95 ≤ 800 ms | Custom telemetry |
| Air-Alarm response (E7) | p95 ≤ 2 секунди (TTFT) | Custom telemetry (special tag `air-alarm`) |
| Air-Alarm trigger detection | p95 ≤ 30 ms | Red-Flag Service rule-scan metric |
| Chat history scroll | 60 FPS, no jank | React Native Perf Monitor |
| API endpoints (non-LLM) | p95 ≤ 200 ms | Datadog APM |
| Database query | p95 ≤ 50 ms | pg_stat_statements |
| App size (initial download) | ≤ 30 MB | App Store metadata |

### 6.2 Scalability (з §10.2)

- Архітектура повинна підтримувати **100K MAU без рефакторингу**.
- Database — read replicas для analytics queries (Phase 2).
- LLM calls — burst capacity **100 concurrent requests**.
- Redis — single instance до 10K MAU; cluster — Phase 2.
- ECS Fargate автоскейлінг: 2–10 інстансів (per §13.4).

### 6.3 Reliability (з §10.3)

- API uptime **≥ 99.5 % (Month 1–3), ≥ 99.9 % (Month 6+)**.
- LLM provider failover **≤ 5 секунд** (rule-of-thumb).
- Daily database backup (PITR через Postgres WAL).
- DR plan: **RTO 4 hours, RPO 1 hour**.

### 6.4 Offline behavior (з §10.10)

- Read-only access до last 50 conversations.
- Queued message sending (E2-S14).
- Local cache: 100 MB SQLite + 50 MB media.
- Auto-sync at next online connection.

### 6.5 Browser / OS support (з §10.9)

- iOS 15+ (≈95 % активних iOS пристроїв станом на 2026).
- Android 10+ (API 29+, ≈88 % активних Android пристроїв в UA).
- Не підтримуються: iPad-specific UX (використовується phone-layout); Wear OS / watchOS.

### 6.6 Accessibility (з §10.6)

- VoiceOver (iOS) і TalkBack (Android) — basic compatibility у MVP.
- Text scale support — usable до 200 % scaling.
- High-contrast mode — Phase 2.
- Color contrast ratio ≥ 4.5:1 (WCAG AA).
- Screen-reader labels на всіх interactive elements.
- Повна WCAG 2.1 Level AA compliance — Phase 2.

### 6.7 Localization (v1.2 — UA-only MVP, EN refactor deferred to Phase 3)

- **UA-only у MVP.** Усі user-facing strings hardcoded українською безпосередньо в JSX / response templates. Немає `t('key')` indirection, немає `react-i18next` setup, немає `en.json` resource files (per DEC-PRD-019, Option 1A — Eugene 2026-05-29).
- **Trade-off accepted:** ~1–2 тижні refactor work коли Phase 3 G1 (EN-launch для Польщі / Чехії / Балтії) почнеться; компенсується ~15 SP економії в S1.
- E10 (Bilingual UA+EN Architecture) епік повністю deferred до Phase 3 G1.
- E1-S2 (language selection screen) deferred до Phase 3 — в MVP немає мови, яку обирати.
- Date / time / number / currency formats — UA-локальні, hardcoded.
- Pluralization — нативні UA форми (1 / 2-4 / 5+) обробляються manual у код-копії; ICU MessageFormat не required для MVP.
- НЕ використовувати RU мову в UI (per §12.3 PRD).
- AI ніколи не відповідає RU, навіть якщо мама пише RU — gently shift на UA (system prompt rule).
- **Phase 3 prep:** при EN-launch refactor (G1), всі strings будуть екстрактовані у `uk.json` + `en.json` resource files; CI lint rule додасться для detect hardcoded user-facing strings.

### 6.8 Air-Alarm Mode — dedicated path (NEW v1.1 — закриває C2)

Air-Alarm Mode (E7) має жорсткіший latency-бюджет (p95 ≤ 2 секунди до першого токена) ніж звичайна AI-розмова (p95 ≤ 3.5 с). Це означає, що у момент тривоги система не може покладатися на повний LLM round-trip з усією композицією system_prompt + RAG + memory.

**Архітектурне рішення:**

1. **Pre-rendered template store** — Content Service зберігає набір pre-approved air-alarm responses (UNICEF / Save the Children trauma-informed templates) у Postgres-таблиці `air_alarm_templates`. Підвантажуються в Redis cache на startup для p95 ≤ 50 ms retrieval.
2. **Dedicated fast-path у AI Service** — при детектуванні air-alarm trigger phrases (`тривога`, `сирена`, `шахед`, `ракета`, `повітряна`, `обстріл`) АБО explicit user-toggled air-alarm mode, AI Service маршрутизує запит через `airAlarmHandler`, який:
   - повертає pre-rendered template одразу (p95 ≤ 500 ms total).
   - **паралельно** запускає LLM-call для personalized follow-up (через 5–10 секунд, *«якщо потрібно більше підтримки — я тут»*).
3. **Fallback при degraded LLM** — якщо LLM provider у failover-стані АБО Redis cache недоступний, AI Service використовує hard-coded set з 3 critical templates (мінімальний UX: *«Дихай. Я з тобою. Знаходься у безпечному місці. Резерв: 102 / 103»*) і логує event `air_alarm_degraded_response`.
4. **Streaming behavior** — air-alarm responses **НЕ** стримляться через SSE (pre-rendered text доставляється atomic для уникнення typing-animation, яка може посилити тривогу).
5. **Trigger detection latency budget** — Red-Flag Service rule-based scanner повинен виявити air-alarm trigger phrases за p95 ≤ 30 ms (нижчий бюджет, ніж стандартний 50 ms для red-flag) — див. §6.1.

**Eventing:**

- `air_alarm_triggered { trigger_source: 'keyword' | 'user_toggle', template_id, response_path: 'cached' | 'degraded' }`.

**Schema:**

```sql
CREATE TABLE air_alarm_templates (
  id UUID PRIMARY KEY,
  trigger_phrase_pattern TEXT NOT NULL,  -- regex pattern for matching
  response_text_uk TEXT NOT NULL,
  target_age_range INT4RANGE,            -- e.g., [6,24] months
  situation_tag VARCHAR(50),             -- 'siren', 'shelter', 'aftermath', 'sleep-interrupted'
  source_attribution VARCHAR(200),       -- 'UNICEF Ukraine 2024' etc.
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_air_alarm_active ON air_alarm_templates(is_active) WHERE is_active = true;
```

**Content management:** Content Service Admin Panel (Retool) має UI для editing templates; усі зміни ревʼюються Scientific Advisor (Лутська) — per system_prompt review process у PRD §E2-S5.

---

### 6.9 Per-user timezone scheduling (NEW v1.1 — закриває C4)

Daily Check-In (E5-S2) має надсилатися о 14:00 local time («nap zone») для кожної мами. Це створює архітектурні вимоги, які PRD не специфікував.

**Schema additions:**

```sql
ALTER TABLE users
  ADD COLUMN timezone VARCHAR(50) DEFAULT 'Europe/Kyiv',  -- IANA tz id
  ADD COLUMN timezone_source VARCHAR(20) DEFAULT 'inferred',  -- 'inferred' | 'device' | 'user'
  ADD COLUMN timezone_updated_at TIMESTAMPTZ;
```

**Timezone resolution:**

1. **Onboarding (E1-S5):** при створенні профілю mobile client передає `device_timezone` (IANA id з `Intl.DateTimeFormat().resolvedOptions().timeZone`); зберігається з `timezone_source = 'device'`.
2. **City-based inference (fallback):** якщо `device_timezone` недоступний, маппимо `users.city` → IANA (Київ / Львів → `Europe/Kyiv`, Краків / Варшава для діаспори → `Europe/Warsaw`, Брест / Рига → відповідні).
3. **User override (Settings):** мама може встановити timezone вручну в Settings → `timezone_source = 'user'`.

**ВПО (displaced persons) handling:**

Persona Maria (PRD §4.2) — ВПО з Харкова → Львів → потенційно Польща. Чоловік у Польщі. Timezone може змінитися несподівано.

- **Daily client-side check:** при кожному foreground app-open mobile client порівнює `device_timezone` з `users.timezone`. Якщо різні І `timezone_source != 'user'` → silent `PATCH /api/v1/users/me { timezone: <new>, timezone_source: 'device' }`.
- **Subtle UX confirmation:** якщо різниця ≥ 3 годин (intercontinental change), показуємо non-blocking toast: *«Ми бачимо, що ти зараз в [Warsaw timezone]. Перевір налаштування ранкових нагадувань.»* → deeplink у Settings.
- **No silent UX shift:** ніколи автоматично не змінюємо час щоденного push без сповіщення (push о 14:00 Kyiv приходить о 13:00 Warsaw — fine; різниця > 3 годин = розрив continuity → toast).

**Scheduler implementation:**

- BullMQ recurring job `daily-checkin-scheduler` запускається щогодини (5 хвилин після hour-boundary).
- На кожному tick: `SELECT user_id, push_token FROM users WHERE TO_CHAR(NOW() AT TIME ZONE timezone, 'HH24') = '14' AND notifications_enabled = true AND last_checkin_pushed_at < NOW() - INTERVAL '12 hours';`
- Для кожного — enqueue push через Notification Service.
- Per-user counter `last_checkin_pushed_at` запобігає дублюванню (наприклад, при rapid TZ changes).

**Edge case — `Europe/Kyiv` DST:** Україна знаходиться у процесі скасування DST (закон ухвалений 2024, набирає чинності 2026 за певних умов). Архітектура повинна використовувати IANA tz database (tzdata) і регулярно її оновлювати — **не hard-code offset**.

---

## 7. Security & Compliance Architecture

### 7.1 Security baseline (з §10.4)

- **TLS 1.3** для всіх communications.
- **AES-256** at-rest encryption.
- **JWT** з 30-day TTL + refresh tokens.
- API rate-limiting per user: 100 msg/hour для chat, 10/hour для auth.
- **OWASP Top 10 audit** перед launch.
- **Penetration testing** раз на 6 місяців.
- **Bug bounty program** (HackerOne) — Phase 2.

### 7.2 Privacy posture (з §10.5)

- **EU data residency** — AWS Frankfurt or Ireland.
- Анонімні analytics — PostHog self-hosted у тому ж EU-кластері.
- **Right to be forgotten (GDPR Art. 17)** — реалізовано через E2-S10 (видалення розмов) + E3-S9 (видалення family memory) + soft-delete з grace-period на всіх таблицях, далі каскадний hard-delete.
- **Data export (GDPR Art. 20)** — реалізовано через E3-S9 + асинхронний job; результат вивантажується у приватний S3-bucket, посилання email’иться.
- **Anonymous Mode** для sensitive conversations (E4-S10) — `conversations.is_anonymous=true`, у такому стані Memory Service НЕ зберігає atomic facts.
- НЕ передавати дані третім сторонам без явної згоди.

### 7.3 GDPR-implementation вимоги (з §11.1)

- Lawful basis: Art. 6(1)(b) — contract; Art. 6(1)(a) — consent for marketing.
- Special categories (mental-health data per Art. 9): explicit consent + extra encryption + reviewed access logs.
- **DPIA** — required before launch (mental health = high-risk processing).
- **DPO appointment** — не обов'язково при < 250 users, але recommended до Month 6.
- **Data Processing Agreement** з LLM-провайдерами (Google, OpenAI, Anthropic) — обов'язково.
- Privacy by Design: anonymous mode, minimal data collection.

Артефакти, які мають бути готові на launch:
- Privacy Policy (UA + EN)
- Terms of Service (UA + EN)
- Data Processing Records (Art. 30)
- DPIA report

### 7.4 Український закон «Про захист персональних даних»

- Реєстрація бази даних персональних даних в Уповноваженому.
- Згода на обробку — explicit, recorded (E1-S4) → live в `user_consents` table.
- Cross-border transfer disclosure: користувачі знають, що дані обробляються в EU.

### 7.5 Special-handling даних

- `escalations` table — secure schema з hashed `user_id_hash`, audit-only access.
- PII detection (картки, телефони, адреси) — strip з logs (per §12.5 PRD).
- Profanity / toxic filter (Google Perspective API) — applied to user input для analytics.

### 7.6 Mobile-store та регуляторні constraints (з §11.6)

- **Apple Guideline 1.4.1** (Medical apps) — disclaimers на every relevant screen + згадка експертів.
- **Apple Guideline 3.1.1** (In-app purchases) — monoPay direct (E8-S5) має risk rejection; потребує legal review → defer Phase 2.
- **Apple Privacy Manifest** (since 2024) — required; усі third-party SDKs мають бути declared.
- **Google Play User Data Policy** — prominent disclosure for sensitive data → E1-S4.

### 7.7 AI Safety та SaMD risk (з §11.5, §11.7)

- Чіткий disclaimer на every relevant screen: *«Тяватяка — не медичний пристрій, не лікарь, не психотерапевт»*.
- НЕ використовувати слова «діагноз», «лікування», «терапія» в user-facing text.
- EPDS позиціонується як «скринінг», не «діагноз».
- НЕ робити specific medication recommendations.
- Якщо приходить enforcement letter — readiness план: switch у «advice only» mode або apply SaMD certification (UA: МОЗ; EU: MDR via CE marking).
- Content reviewed by licensed Ukrainian psychologist (Світлана Ройз) перед launch.
- Suicidal-ideation handling per AAS (American Association of Suicidology) safe-messaging guidelines.

### 7.8 EU AI Act readiness (з §11.9)

- High-risk AI categories include mental health — потрібно risk-management system.
- Transparency obligation: користувачка знає, що чатить з AI.
- Disclosure: чесно показуємо *«я не людина»* на onboarding і у chat.

### 7.9 Anonymous Mode — повний lifecycle (NEW v1.1 — закриває C3)

Anonymous Mode (E4-S10) — для sensitive розмов (суїцид, насильство, зрада); per-conversation flag. У PRD визначено behavioral вимоги; нижче — конкретна архітектурна реалізація.

**Schema additions:**

```sql
ALTER TABLE conversations
  ADD COLUMN is_anonymous BOOLEAN DEFAULT false,
  ADD COLUMN expires_at TIMESTAMPTZ NULL,    -- NULL для not-anonymous
  ADD COLUMN anonymized_at TIMESTAMPTZ NULL; -- встановлюється cron-ом при видаленні

-- Партіальний індекс для efficient cron lookup:
CREATE INDEX idx_conversations_expires
  ON conversations(expires_at)
  WHERE is_anonymous = true AND expires_at IS NOT NULL;
```

**При створенні anonymous conversation:**

- `is_anonymous = true`
- `expires_at = NOW() + INTERVAL '24 hours'`
- `user_id` зберігається (для billing / rate-limit), але AI Service отримує **hashed surrogate** (`sha256(user_id || conversation_id || daily_salt)`) у prompt context.

**Behavior contract:**

| Component | Normal conversation | Anonymous conversation |
|---|---|---|
| Memory Service | upsert atomic facts | **НЕ викликається** |
| PostHog events | full `user_id` | hashed surrogate; `is_anonymous: true` flag |
| Logs (Pino) | `user_id` у structured log | masked: `user:[anon-XXXX]` |
| Sentry breadcrumbs | `user.id` set | `user.id = 'anonymous'` |
| Escalations (E4-S6) | full `user_id_hash` | додатковий `is_from_anonymous: true` flag — **safety > anonymity** |
| Conversation message storage | indefinite | до `expires_at` |

**Hourly cron (BullMQ recurring job `cleanup-anonymous-conversations`):**

1. `SELECT id FROM conversations WHERE is_anonymous = true AND expires_at < NOW() AND anonymized_at IS NULL LIMIT 1000;`
2. Для кожного:
   - `DELETE FROM messages WHERE conversation_id = ?;`
   - `UPDATE conversations SET title = NULL, summary = NULL, anonymized_at = NOW() WHERE id = ?;`
   - (Зберігаємо row у `conversations`, бо `escalations` можуть посилатися; conversation стає shell без content.)
3. Log telemetry: `anonymous_conversation_purged { conversation_id, age_hours }`.
4. Cron tolerance: missed run → next run picks up backlog без потреби manual intervention.

**Edge cases:**

- Користувачка повертається в anonymous conversation ≥ 24h після створення → бачить empty thread з повідомленням *«Ця розмова була автоматично видалена для твоєї приватності. Хочеш почати нову анонімну розмову?»*.
- Якщо escalation спрацював у anonymous mode → `escalations` row створюється з `is_from_anonymous: true`; conversation messages цього escalation НЕ зберігаються (даже як backup), але `escalation_summary` (short LLM-generated 1-sentence) зберігається у `escalations.summary` для admin review. **Safety overrides anonymity per §7.5.**
- Якщо `user_id` видаляється (GDPR Art. 17) → каскад знищує і ці conversation shells (per `ON DELETE CASCADE` на FK `conversations.user_id`).

**Threat model нотатки:**

- Логи Datadog / Sentry / PostHog мають окремий retention (90 днів за дефолтом). Anonymous mode не може гарантувати їх видалення раніше, тому masking на write-time critical (а не post-hoc cleanup).
- Backups RDS (PITR через WAL) технічно містять `messages` content до moment hard-delete + один WAL-cycle. Retention бекапів — 7 днів; user-visible UX має описувати це чесно (TBD у Privacy Policy copy — додати до Step 2 контрактів).

---

## 8. Deployment & Environments

### 8.1 Deployment topology (verbatim з §13.4)

```
                    ┌──────────────────────┐
                    │   CloudFront CDN     │
                    │ (static assets only) │
                    └──────────────────────┘
                              │
                              ▼
              ┌────────────────────────────┐
              │      AWS ALB (Frankfurt)    │
              └────────────────────────────┘
                              │
                              ▼
        ┌─────────────────────────────────────┐
        │  ECS Fargate (auto-scaling 2-10)    │
        │  - api-gateway (Node.js)            │
        │  - workers (BullMQ consumers)       │
        └─────────────────────────────────────┘
              │                  │
              ▼                  ▼
   ┌──────────────────┐  ┌────────────────┐
   │  RDS PostgreSQL  │  │ ElastiCache    │
   │  (Multi-AZ HA)   │  │  Redis 7       │
   │  + pgvector ext  │  │  (cache + jobs)│
   └──────────────────┘  └────────────────┘
              │
              ▼
   ┌──────────────────┐
   │  S3 (EU-Central) │
   │  - user exports  │
   │  - backups       │
   └──────────────────┘

External: Gemini API / OpenAI API / Anthropic API / RevenueCat / SendGrid
Monitoring: Datadog APM + Sentry + PostHog (self-hosted на окремому ECS)
```

### 8.2 Environment matrix (з §13.6)

| Env | Purpose | Data | Cost approx |
|---|---|---|---|
| local | Dev | Mock | — |
| dev | Shared dev | Anonymized test | ~$50 / міс |
| staging | Pre-prod, real LLM | Synthetic | ~$200 / міс |
| prod | Production | Real | ~$1500–3000 / міс @ 10K MAU |

### 8.3 CI/CD pipeline (з §13.5)

```
PR opened → GitHub Actions:
  1. Lint (ESLint, Prettier, TypeScript check)
  2. Unit tests (Jest, ≥80% coverage required)
  3. Integration tests (Postgres docker, mocked LLM)
  4. Red-flag regression test (E4-S9 dataset)
  5. Build (mobile: EAS Build, backend: Docker)
  6. Security scan (Snyk, OWASP ZAP)

Merge to main →
  1. Deploy to staging (ECS)
  2. E2E tests (Detox для мобільного, Postman для API)
  3. Manual QA gate

Manual trigger →
  1. Deploy to production (blue-green via ECS)
  2. Smoke tests
  3. Mobile: EAS Submit to App Store / Google Play

Rollback: 1-click через GitHub Actions revert
```

### 8.4 Quality gates (з §16.4)

Deploy блокується якщо:
- Unit-test coverage < 80 %.
- E2E-тести failing.
- Red-flag regression тест failing.
- TypeScript errors або lint errors.
- Security scan — high-severity findings.
- PII / Privacy detection у logs.

### 8.5 IaC та DevOps headcount

- **Terraform 1.7+** як IaC; GitHub Actions як CI/CD.
- Команда: **0.3 FTE DevOps** у MVP (per §15.3) — обмежений ресурс; компенсується вибором managed-сервісів (ECS Fargate, RDS Multi-AZ, ElastiCache, Retool self-hosted але мінімальний ops).

---

## 9. Observability

### 9.1 Базовий стек (з §10.8)

- **APM:** Datadog або New Relic — all requests, slow queries, errors.
- **Logging:** structured JSON (Pino), centralized (Datadog Logs або Loki).
- **Error tracking:** Sentry (EU region).
- **Product analytics:** PostHog (self-hosted EU).
- **Uptime monitoring:** Better Stack (former Better Uptime) — public status page.
- **LLM monitoring:** custom dashboard з token-costs, latency, error-rates per provider.

### 9.2 Dashboards (з §14.5)

1. **Product Dashboard** — Funnel, NSM, activation, retention cohorts.
2. **Safety Dashboard** — Red-flag escalations, EPDS results trends, resource clicks (anonymized).
3. **Revenue Dashboard** — MRR, ARR, LTV, CAC, churn cohorts.
4. **Technical Dashboard** — Latency, errors, LLM costs, infra costs.
5. **Content Dashboard** — Most-discussed topics, RAG hit rates.

Доступ:
- Product / founder — всі dashboards.
- Engineering — technical.
- Safety lead — safety + product.
- Finance — revenue.

### 9.3 Quality counter-metrics (з §14.4)

| Метрика | Target | Алгоритм |
|---|---|---|
| Refund rate | < 3 % | refunds / paid subscriptions, monthly |
| Support tickets per WAU | < 0.05 | tickets / WAU, weekly |
| NPS | > 30 (M3), > 45 (M12) | survey кожні 90 днів |
| Negative sentiment in conversations | < 5 % | sample audit 100 / тиждень |
| False-positive red-flag rate | < 10 % | admin review classifications |
| AI hallucination rate | < 2 % | manual audit 50 / тиждень |
| Latency p95 | < 3.5 s TTFT | APM |
| App crashes per session | < 0.1 % | Sentry |

### 9.4 Подієва схема (PostHog, з §14.3)

Усі події логуються в self-hosted PostHog у EU-регіоні. Категорії:

- **Auth / Onboarding**: `app_opened`, `signup_started`, `signup_completed { source }`, `onboarding_step_completed { step }`, `child_profile_created`, `quiz_completed { temperament_tags }`, `welcome_message_received`.
- **Chat**: `message_sent { conversation_id, length }`, `ai_response_received { latency_ms, tokens, provider, fallback_used }`, `quick_reply_clicked { suggestion }`, `message_reported { reason }`, `conversation_finalized`.
- **Safety**: `red_flag_triggered { category, confidence, layer }`, `escalation_modal_shown`, `resource_clicked { resource_id }`, `sos_button_pressed`, `anonymous_mode_toggled { enabled }`.
- **Engagement**: `checkin_completed { mood }`, `streak_milestone { days }`, `epds_started`, `epds_completed { score, category }`.
- **Monetization**: `paywall_shown`, `trial_started { source }`, `subscription_purchased { provider, product_id }`, `subscription_cancelled { reason }`, `refund_requested`.
- **Memory**: `memory_viewed`, `memory_fact_edited`, `memory_fact_deleted`, `memory_wiped`.
- **Other**: `language_changed { from, to }`, `push_received { type }`, `push_opened { type }`, `app_backgrounded`, `app_crashed { error_signature }`.

---

## 10. Disaster Recovery & Resilience

### 10.1 DR targets

- **RTO: 4 години** (per §10.3).
- **RPO: 1 година** (per §10.3).
- **Daily database backup** через Postgres WAL з PITR.
- **Multi-AZ HA** для RDS PostgreSQL у Frankfurt.

### 10.2 LLM-провайдер resilience

- Health-check кожні 60 секунд для primary провайдера (mitigation R2).
- Circuit-breaker pattern; автоматичний fallback на GPT-4o-mini за ≤ 5 секунд.
- Anthropic (Claude Haiku 4.5) — fallback rule-based-only mode для red-flag при відмові API (per §15.2).
- Prompt caching (Anthropic) — використовується для зменшення costs (R19) та зниження залежності від tail-latency.

### 10.3 Війна як operational threat (з R9)

- **Distributed team:** Київ + Львів + Польща.
- **Power resilience:** Starlink + UPS + генератори у локальних офісах.
- **Stripe EU backup** для платежів (на випадок недоступності monoPay / monobank infrastructure).
- AWS Frankfurt — поза UA-юрисдикцією; serverbase не залежить від UA power grid.

### 10.4 External-dependencies failover plan (з §15.2)

| Dependency | Critical? | Backup Plan |
|---|---|---|
| Google Cloud (Gemini) | Yes | OpenAI fallback (E2-S7) |
| OpenAI API | Yes (fallback) | Anthropic Claude як next-fallback |
| Anthropic API | Medium (classifier) | Rule-based only mode |
| Apple App Store | Yes | Web app fallback (Phase 2) |
| Google Play | Yes | APK direct distribution (last resort) |
| RevenueCat | Medium | Native StoreKit / Play Billing direct |
| SendGrid | Medium | AWS SES backup |
| AWS Frankfurt | Yes | Multi-AZ within region; DR plan |
| Scientific Advisors | High (brand trust) | Backup advisor pool, written contracts |
| monoPay | Medium (Phase 2) | Stripe EU as fallback for direct payments |

---

## 11. Cost Model (MVP)

### 11.1 Інфраструктурні витрати по середовищах (з §13.6)

| Env | Cost approx |
|---|---|
| local | — |
| dev | ~$50 / міс |
| staging | ~$200 / міс |
| prod | ~$1500–3000 / міс @ 10K MAU |

### 11.2 LLM-costs as a function of model choice

З §13.1 — пер-провайдерні токен-ціни, які формують основу economic model:

| Provider / Model | Ціна (per 1M tokens, in/out) | Роль |
|---|---|---|
| Gemini 2.5 Flash | $0.30 / $2.50 | Primary AI |
| GPT-4o-mini | $0.15 / $0.60 | Fallback |
| Claude Haiku 4.5 | $1 / $5 | Red-flag classifier |
| OpenAI text-embedding-3-small | $0.02 | Embeddings (memory + RAG) |

Mitigation для cost-escalation (R19): multi-provider strategy, prompt caching (Anthropic), context shrinking.

> [GAP: PRD не містить per-MAU юніт-економіки LLM-витрат (cost per active conversation, breakdown infra vs. LLM у $1.5K–3K bucket). Див. §13 «Known Gaps».]

---

## 12. Architecture Risks

Підмножина з §15.1 — ризики, для яких архітектура є основним surface або mitigation.

| # | Ризик | P | I | Architectural mitigation |
|---|---|---|---|---|
| **R1** | LLM hallucination → невірна медична порада → шкода | High | Critical | Жорсткий system prompt; обов'язковий red-flag escalation у hot-path; RAG-grounding відповідей (`retrieved_knowledge_chunks` у prompt); weekly audit 50 розмов; disclaimer на every relevant screen |
| **R2** | LLM provider downtime (Gemini) | Medium | High | Auto-failover на GPT-4o-mini; circuit-breaker; health-check кожні 60 с; multi-provider SDK abstraction в AI Service |
| **R3** | UA payment conversion < 3 % при 99 грн | Medium | High | Архітектурно — підтримка кількох payment-провайдерів (RevenueCat + monoPay + Stripe EU backup), щоб не блокувати продуктові експерименти з ціною |
| **R7** | Apple App Store rejection через mental health / medical | Medium | Critical | Privacy Manifest з усіма SDKs; pre-submission review за Apple Guideline 1.4.1; disclaimers у кожному relevant flow; defer monoPay direct до Phase 2 (R8) |
| **R9** | Війна — team displacement, blackouts | High | High | Distributed Київ + Львів + Польща; AWS Frankfurt (поза UA grid); Starlink + UPS + генератори; Stripe EU backup |
| **R13** | Privacy breach / data leak | Low | Critical | EU-only storage; AES-256 at-rest, TLS 1.3 in-transit; PII strip з logs; secure schema для `escalations`; SOC2-ready practices |
| **R14** | False-negative red-flag (missed crisis) | Low | Critical | Hybrid detection (rule + LLM classifier); regression-dataset з 200+ items; 75 % recall mandatory; user-reports loop; SOS-button always-visible |
| **R15** | False-positive red-flag (annoying users) | Medium | Medium | 90 % precision mandatory; admin-review weekly; gentle tone of escalation block |
| **R17** | RAG content quality drift | Medium | Medium | Quarterly refresh process; user-reports loop у LLM-eval dataset |
| **R18** | DPIA не пройде → not GDPR-compliant | Low | High | Pre-launch DPIA з external EU privacy consultant; Privacy-by-Design baked in (anonymous mode, secure schema, minimal data) |
| **R19** | LLM cost-ескалація (price increase) | Medium | Medium | Multi-provider стратегія; prompt caching (Anthropic); context shrinking; multi-tier model usage (Haiku тільки для classifier) |

Інші ризики з §15.1 (R4 — комодитизація ChatGPT, R5 — конкуренти Joy/Era, R6 — SaMD регуляція, R8 — monoPay policy, R10 — інфлюенсер-CAC, R11 — Advisory Board, R12 — Komarovsky licensing, R16 — mobile platform shifts, R20 — co-parent conflict) — продуктові / юридичні / маркетингові, поза scope архітектури.

---

## 13. Known Gaps & Open Questions

Нижче — речі, які важливі для повної архітектурної визначеності, але PRD їх не специфікує (або специфікує неповно). Команді треба заповнити їх перед або в S0–S1.

- **[GAP: Capacity planning at 100K users]** — §10.2 каже «архітектура має підтримувати 100K MAU без рефакторингу», але немає конкретних чисел: скільки інстансів ECS, які instance-розміри RDS, який pgvector index sizing, скільки concurrent SSE connections per instance. Auto-scaling діапазон 2–10 (§13.4) явно заточений під MVP-навантаження, не під 100K MAU.
- **[GAP: Detailed RTO / RPO procedures]** — задекларовано RTO 4h / RPO 1h, але немає runbook'у: хто запускає restore, як перевіряється PITR, чи робиться cross-region snapshot (важливо в умовах війни — Frankfurt теоретично достатньо, але другий регіон для cold standby не описаний).
- **[GAP: Observability SLOs]** — є performance budgets у §10.1, але немає формальних SLO/SLI з error budget та alerting thresholds. «Datadog або New Relic» — рішення ще не прийняте.
- **[GAP: On-call rotation]** — §16.3 згадує «on-call rotation встановлено для перших 4 тижнів», але немає опису ротації, ескалаційного дерева, severity-tiering, paging-каналів.
- **[GAP: Secrets management]** — не сказано, як зберігаються API-keys для Gemini / OpenAI / Anthropic / RevenueCat / monoPay / SendGrid. AWS Secrets Manager / Parameter Store / GitHub Encrypted Secrets — не специфіковано.
- **[GAP: Access control / IAM model]** — для admin-доступу (Retool, Datadog, PostHog), для разработчиків (read-only prod DB?). §14.5 описує доступ до dashboards, але не до сирих даних.
- **[GAP: Detailed retention policy]** — soft-delete з grace-period згадано, але точна тривалість grace-period і terms hard-delete не специфіковані; також не сказано про retention для logs / analytics / backups (наскільки довго PostHog/Datadog/Sentry зберігають дані з PII implications).
- **[GAP: Cost breakdown per MAU]** — $1500–3000/міс @ 10K MAU — це загальна цифра, без розподілу infra vs. LLM. Це важливо для LTV/CAC ratio та для R19 (LLM price escalation) mitigation.
- **[GAP: Cross-region DR]** — все живе в eu-central-1; що відбувається при region-wide outage? §15.2 каже «Multi-AZ within region; DR plan», але самого DR-плану між регіонами немає.
- **[GAP: Service-decomposition roadmap]** — §5.3 перераховує модулі як логічні сервіси, §13.4 показує єдиний `api-gateway` Node.js-моноліт + `workers`. Не зафіксовано, коли і за яким сигналом доменні сервіси (AI / Memory / Red-Flag / Payment / Notification) виокремлюються у власні deployments.
- **[GAP: Mobile crash / OTA-update strategy]** — Expo SDK 51 підтримує OTA-updates, але §13 не описує політику використання (як часто, через які channels, A/B на staged rollouts).
- **[GAP: Streaming connection scale]** — chat-flow використовує SSE; немає опису як це поведе при scale: keep-alive timeout на ALB, max-connections per Fargate task, backpressure стратегія.
- **[GAP: Anonymous-mode threat model]** — `is_anonymous=true` відключає memory write, але PRD не описує: чи відключаються events у PostHog, чи зберігається сама розмова, як саме user_id маскується у logs.
- **[GAP: Multi-tenancy для B2B (Phase 2/3)]** — Phase 3 згадує B2B / HR-benefits, але schema (users, children) не передбачає `organization_id`. Це нерозвʼязаний архітектурний борг.

### Інконсистентності, помічені у PRD

- **Vector DB choice:** §13.1 каже «pgvector 0.7+», але діаграма §5.1 малює pgvector як окремий блок поряд з «PostgreSQL» — насправді це extension всередині того ж Postgres. Не критично, але візуально вводить в оману.
- **APM tool:** §10.8 — «Datadog або New Relic», §13.1 — фіксовано «Datadog», §13.4 — теж «Datadog APM». Рішення фактично прийняте на користь Datadog; формулювання у §10.8 застаріле.
- **Notification opt-in scope:** §11.3 каже «marketing push потребує opt-in», але §10.4 не згадує цього як rate-limit / consent-check у API Gateway. Notification Service повинен мати окремий consent-gate, який PRD прямо не описує.
- **monoPay у MVP vs. Phase 2:** §5.1 діаграма показує `mono + RevenueCat` як активний payment backend, §13.1 теж згадує monoPay; але R8 (§15.1) рекомендує defer monoPay до Phase 2 через ризик Apple/Google policy violations. У MVP — Apple Pay / Google Pay primary через RevenueCat. Діаграму варто оновити.
- **Анонімні analytics:** §10.5 каже «Анонімні analytics (PostHog self-hosted)», але event schema у §14.3 містить події з user-level cohort tracking (`subscription_purchased`, `child_profile_created` etc.). «Анонімні» у цьому контексті означає «не передаються 3rd party», не «без user-ідентифікаторів» — варто експліцитно проговорити.
- **Postgres version:** §13.1 — «PostgreSQL 16.x», §13.4 — «RDS PostgreSQL» без версії. Не суперечність, але §13.4 варто доуточнити.
