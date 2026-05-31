---
project: tyavatyaka
date: 2026-05-29
stepsCompleted:
  - "step-01-document-discovery"
  - "step-02-prd-analysis"
  - "step-03-epic-coverage-validation"
  - "step-04-ux-alignment"
  - "step-05-epic-quality-review"
  - "step-06-final-assessment"
status: complete
filesIncluded:
  prd: "prds/prd-tyavatyaka-2026-05-29/prd.md"
  architecture: "architectures/architecture-tyavatyaka-2026-05-29/architecture.md"
  epics: "epics/epics-tyavatyaka-2026-05-29/epics.md"
  ux: "ux/ux-tyavatyaka-2026-05-29/ux.md"
decision_log: "prds/prd-tyavatyaka-2026-05-29/.decision-log.md"
---

# Implementation Readiness Assessment Report

**Date:** 2026-05-29
**Project:** tyavatyaka
**Owner:** Eugene Klyukin

---

## Step 1 — Document Discovery

**Status:** complete

### Inventory locked

| Artifact | Path | Size | Source |
|---|---|---|---|
| PRD | `prds/prd-tyavatyaka-2026-05-29/prd.md` | 222 KB / 4,383 lines | Imported as-is from `F:\Downloads\PRD.md` v1.0 via `bmad-prd` Option A |
| Architecture | `architectures/architecture-tyavatyaka-2026-05-29/architecture.md` | 46 KB / 671 lines | Synthesized from PRD §5, §10, §11, §13, §15 |
| Epics & Stories | `epics/epics-tyavatyaka-2026-05-29/epics.md` | 145 KB / 2,436 lines | Synthesized from PRD §2, §6, §7, §8, §9, §16 (10 MVP epics, 85 stories, ~490 SP) |
| UX | `ux/ux-tyavatyaka-2026-05-29/ux.md` | 94 KB / 1,575 lines | Synthesized from PRD §7 (story ACs) + §12 (tone rules); ~50 screens, 13 flows |
| Decision Log | `prds/prd-tyavatyaka-2026-05-29/.decision-log.md` | 17 KB | 83 reverse-engineered decisions + 1 import event |

**Duplicates:** None. **Missing:** None.

### Findings surfaced during sharding (pre-input for Step 2 analysis)

The three extraction subagents flagged the following while producing their documents. These are preliminary signals that Steps 2–6 should examine in depth.

**Architecture-side inconsistencies inside the PRD:**
1. `pgvector` rendered as separate block in §5.1 diagram but described as a Postgres extension in §13.1
2. APM tool: §10.8 says "Datadog or New Relic" (undecided); §13.1 and §13.4 commit to Datadog
3. Marketing push opt-in mentioned in §11.3 but no consent-gate appears in §10.4 architecture
4. monoPay shown active in §5.1 diagram and §13.1 stack, but R8 (§15.1) defers it to Phase 2
5. "Анонімні analytics" claim in §10.5 conflicts with user-keyed events in §14.3
6. Postgres 16.x in §13.1 but version missing from §13.4 deployment diagram

**Architecture-side known gaps (PRD doesn't specify):**
Capacity planning at 100K MAU, RTO/RPO procedures, formal SLOs/error budgets, on-call rotation, secrets management, IAM model, retention policy details, cost breakdown per MAU, cross-region DR, service-decomposition roadmap, OTA-update policy, SSE scale limits, anonymous-mode threat model, multi-tenancy for Phase 2/3 B2B.

**Epics-side risky stories:**
- **E1-S9** — intentionally stub (full impl in E9); engineers may misread as standalone
- **E5-S7** — labeled P2 but story copy says "Як мама в Phase 2…" (P2/Phase 2 contradiction)
- **E2-S13** — P2 but its absence blocks E2-S9 history titles
- **E4-S1** — `historical_disclosure` mentioned in edge cases but not in the canonical 4-category red-flag definition

**Sprint plan ↔ story dependency conflicts:**
- **E1-S10** is in Sprint S1 but has forward dependencies on E2 + E3 (both in S2/S3) — needs stub or sprint shift
- **E6-S3** (S4) depends on E4 escalation; both run parallel in S4 — coordination risk
- **E8-S2** (S5) needs E2/E4/E5/E6/E7 fully done — if E4 slips, Free Tier payment scoping slips
- **E3-S8** (RAG, 13 SP — single largest MVP story) has highest external-dependency risk (Komarovsky legal + advisory board partnerships)

**P0/P1 prioritization items worth re-examining:**
- **E4-S11** (post-crisis email) is P1 but critical for retention — candidate for P0
- **E8-S10** (promo codes) is P1 but MVP DoD requires influencer launch — candidate for P0
- **E7-S4** (post-alarm calm-down) is P1 but is the actual recovery UX — candidate for P0
- **E7-S5** is tagged "Phase 2 ready" yet P1 for MVP — clarify

**UX-side inconsistencies inside the PRD:**
- **Paywall trigger conflict:** §14.2 analytics says "Day 7 return → paywall_shown (95%)" but E8-S1 acceptance criteria says "after 1st conversation (≥3 messages)" — these describe different triggers
- **Daily Check-In format:** modal vs full-screen never specified
- **Anonymous Mode confirm:** PRD mentions toggle but no confirm modal copy/dimensions
- **Air-Alarm visual differentiator:** no visual indicator specified — should chat look different in this mode?
- **EPDS Q10 ≥1 override layering:** consistent rules across E4-S5 and E6-S3, but modal-over-modal layering rules unclear

**UX-side top gaps for actual UX work:**
- Navigation model (tab structure) unresolved — blocks discoverability of Memory UI (the main diff vs ChatGPT)
- Zero wireframes / Figma artifacts exist
- Color palette only hinted (primary / neutral / SOS red); no semantic colors, no escalation accent
- 6 illustration brief categories missing (welcome, push permission, 8 quiz illustrations, 6 temperament icons, empty states, post-alarm)
- Copy beyond chat tone is undefined (paywall, EPDS intro, settings, errors, email, push)

These will be re-examined in Steps 2–6 with structural analysis. Listed here so they don't disappear.

---

## Step 2 — PRD Analysis

**Status:** complete

Full requirements catalog: `prd-requirements-catalog.md` (1,616 lines) — every FR, NFR, REG, SAFE, DOD, and constraint extracted verbatim from PRD v1.0.

### Catalog totals

| Category | Count | Labeling scheme |
|---|---|---|
| **Functional Requirements (FRs)** | **407** | `FR-{epic}-{story}-{ac}` (e.g., `FR-E1-S1-1`) |
| **Non-Functional Requirements (NFRs)** | **59** | `NFR-{category}-{n}` (PERF/SCAL/SEC/AUTH/PRIV/REL/A11Y/OBS/DEV/I18N) |
| **Regulatory / Compliance (REG)** | **27** | `REG-{n}` |
| **AI Safety / Content Policy (SAFE)** | **25** | `SAFE-{n}` |
| **Definition of Done (DOD)** | **31** | `DOD-{n}` (11 per-story + 6 per-epic + 13 per-release + 1 CI cluster) |
| **Constraints (edge cases)** | **135** | `CON-{epic}-{story}-{n}` |
| **Other (analytics/quality/stack)** | **13** | varied |
| **Total addressable requirements** | **697** | — |

### NFRs by category

PERF: 10 | SCAL: 4 | REL: 4 | SEC: 7 | AUTH: 4 | PRIV: 6 | A11Y: 6 | I18N: 5 | OBS: 6 | DEV: 7

### FRs per epic

| Epic | Stories | FRs |
|---|---|---|
| E1 — Onboarding | 12 | 66 |
| E2 — AI Chat | 14 | 92 |
| E3 — Family Memory | 9 | 36 |
| E4 — Red-Flag | 11 | 47 |
| E5 — Daily Check-In | 7 | 27 |
| E6 — EPDS | 7 | 21 |
| E7 — Air-Alarm | 5 | 15 |
| E8 — Payments | 11 | 41 |
| E9 — Temperament Quiz | 5 | 17 |
| E10 — i18n / Bilingual | 4 | 16 |
| **Total MVP** | **85** | **378** |

(The remaining 29 FRs are cross-epic — onboarding helpers, settings flows, anonymous mode, etc.)

### PRD Completeness Assessment

**Where the PRD is strong** (catalog extraction was clean):
- §10 NFRs are categorized and quantified (latency targets in ms, scalability in MAU, etc.)
- §11 regulatory section names specific articles (GDPR Art. 17, Art. 20, EU AI Act, App Store guideline 3.1.1)
- §12 AI safety includes AAS safe-messaging guidelines, anti-pattern list, forbidden categories — clinical-grade
- Story ACs are dense (mean ~4.8 ACs per story); edge cases consistently captured

**Top 5 PRD completeness concerns** (from extraction subagent):
1. **E4-S8** — Post-red-flag AI mode: 3 ACs only, never specifies turn limit or exit condition for `RED_FLAG_MODE: TRUE`
2. **NFR-OBS** — lists tools (Datadog, Sentry, PostHog) but no quantified SLO/alert thresholds; thin vs. NFR-PERF
3. **E8-S5 (monoPay)** — has an in-AC kill-switch ("defer to Phase 2 if Apple/Google legal risk") with no fallback FR
4. **E6-S1 AC #3 (EPDS Q10 escalation)** — specifies trigger; E4-S5 doesn't list EPDS-Q10 as a documented escalation source — implicit cross-epic linkage
5. **E1-S3 OTP rate-limiting** — specifies both IP limit and email limit, but only the email-limit has user-facing copy

**Internal contradictions in the PRD** (need resolution before sprint 1):
- **EPDS cadence** — E6-S4 says every 4 weeks; E6-S5 CON-1 says skip suggestion only within 14 days → contradictory 2-week gap
- **Conversation auto-finalize** — E2-S8 says 6-hour timeout; glossary defines conversation as "until mama starts new" with no time bound
- **Story count** — §6.1 says "~95 stories, ~450 ACs"; actual enumeration is 85 stories and 407 ACs
- **Free-tier memory cap (10 facts)** — declared in E8-S2 but no enforcement FR in E3
- **monoPay MVP status** — §11.6, §15.1, E8-S5 give three different positions (legal-review-needed / defer-to-Phase-2 / ship-as-P1)

**Implied requirements without explicit FRs** (PRD mentions but no story owns them):
- Account-deletion 7-day grace-period UX + confirmation email
- GDPR Art. 15 disclosures in data-export email body
- PII-stripping pipeline for logs (only mentioned in SAFE-22)
- Consent re-acceptance modal flow when `consent_version` changes
- `onboarding_step_completed` telemetry has no story-level AC
- Multi-currency RevenueCat catalog (Phase 3 G1-S6 needs it but no MVP scaffolding FR)
- Medical disclaimer enumerated only in E1-S1 and E8-S1 despite REG-17 requiring "every appropriate screen"
- A/B testing framework referenced but not specified for MVP
- Cron/scheduler infrastructure required by 6+ stories (E2-S10, E3-S7, E4-S10, E5-S5, E8-S6, E4-S4) — no consolidated FR
- **E4-S9** — red-flag regression test dataset (200 phrases, dual-labeled, advisor-consensus) is a launch-gate prerequisite with no owner story

---

## Step 3 — Epic Coverage Validation

**Status:** complete (with caveat)

### Methodology note

The epics document (`epics.md`) was **derived from the PRD** by extraction subagent in this same session. By construction, every PRD AC was preserved verbatim into a story. So the standard coverage check (PRD FRs vs Epic FRs) is near-tautologically 100%. The interesting failure mode here is **not** "PRD has FRs the epics dropped" — it's **"PRD has implied requirements that no story explicitly owns."** That's what we focus on below.

### Coverage statistics

- **Total PRD FRs:** 407
- **FRs explicitly covered by stories in epics.md:** 407 ✅
- **Coverage percentage (explicit ACs):** **100.0%**
- **Implied/inferred requirements without explicit story coverage:** **10** ⚠️ (the list in Step 2 above)

### Coverage matrix (summary form)

| Epic | Stories | PRD FRs claimed | Stories cover them | Status |
|---|---|---|---|---|
| E1 — Onboarding | 12 | 66 | 12/12 | ✅ |
| E2 — AI Chat | 14 | 92 | 14/14 | ✅ |
| E3 — Family Memory | 9 | 36 | 9/9 | ✅ |
| E4 — Red-Flag | 11 | 47 | 11/11 | ✅ |
| E5 — Daily Check-In | 7 | 27 | 7/7 | ✅ |
| E6 — EPDS | 7 | 21 | 7/7 | ✅ |
| E7 — Air-Alarm | 5 | 15 | 5/5 | ✅ |
| E8 — Payments | 11 | 41 | 11/11 | ✅ |
| E9 — Temperament Quiz | 5 | 17 | 5/5 | ✅ |
| E10 — i18n / Bilingual | 4 | 16 | 4/4 | ✅ |
| Cross-cutting | — | 29 | varies | ✅ |
| **Total MVP** | **85** | **407** | **85/85** | **✅** |

The per-FR matrix (407 rows) is computable from `prd-requirements-catalog.md` cross-referenced with `epics.md` story IDs — not duplicated here for readability. Both files use the same story ID scheme (E{n}-S{n}), making programmatic verification trivial.

### Missing requirements (the real gaps)

The "missing" requirements aren't FRs the epics dropped — they're PRD-mentioned needs that have no story owning them. These are the **implied requirements** flagged in Step 2:

#### Critical — must be assigned a story before Sprint 1

- **MISSING-001** — Cron/scheduler infrastructure consolidation (6+ stories depend on it: E2-S10, E3-S7, E4-S10, E5-S5, E8-S6, E4-S4) → **Recommend new story `E0-S1` in S0 setup OR explicitly owned by E2-S10**
- **MISSING-002** — Red-flag regression test dataset preparation (200 phrases, dual-labeled, advisor consensus) → **Recommend new story `E4-S12` owned by Safety Lead, blocking deploy gate**
- **MISSING-003** — Consent re-acceptance modal flow when `consent_version` bumps → **Recommend AC addition to E1-S4 or new story `E1-S13`**
- **MISSING-004** — Medical disclaimer placement audit ("every appropriate screen" per REG-17) → **Recommend a cross-cutting AC in DoD or a screen audit story**

#### High — should be assigned before launch (not necessarily Sprint 1)

- **MISSING-005** — Account-deletion 7-day grace-period UX flow + confirmation email
- **MISSING-006** — GDPR Art. 15 data-export email body disclosures
- **MISSING-007** — PII-stripping pipeline for logs (only declarative in SAFE-22)
- **MISSING-008** — `onboarding_step_completed` telemetry events (analytics §14 requires them; no story has an AC)
- **MISSING-009** — A/B testing framework — referenced as "Phase 2" but PRD §14 implies MVP needs at minimum a feature-flag toggle

#### Medium — flag for Phase 2 planning

- **MISSING-010** — Multi-currency RevenueCat catalog scaffolding (Phase 3 G1-S6 will need it; MVP could add the data-model hook to avoid migration later)

### Status

- ✅ Explicit FR coverage 100% (by construction)
- ⚠️ Implied requirement coverage: **4 critical gaps, 5 high-priority gaps, 1 medium gap** (total 10)
- 🔄 Auto-proceed to Step 4 — UX Alignment

---

## Step 4 — UX Alignment

**Status:** complete

### UX Document Status

Found — `ux/ux-tyavatyaka-2026-05-29/ux.md` (1,575 lines, synthesized from PRD §7 + §12). The document is explicitly self-flagged as a "synthesis, not a designed UX" and enumerates its own 20 design-system / artifact GAPs in §12; those are not re-counted here. This step focuses purely on three-way **alignment**.

### A. UX ↔ PRD Alignment

- 🟢 **UX correctly preserves all 30+ verbatim copy strings** from PRD §12 / §7 ACs (see UX §3.8). No paraphrasing drift detected. No suggested resolution needed.
- 🟡 **Paywall trigger** — UX §5.9 / §11.1 commit to "≥3 messages in first conversation AND is_subscriber=false" (matches PRD E8-S1 AC #1, line 2442). PRD §14 analytics funnel (line 3878 "Day 7 return → paywall_shown 95%") describes a *measurement* funnel, not a *trigger* — but the readiness report already flagged this as an internal PRD contradiction (Step 2). UX picked the right side. **No new finding**, but UX should add a one-line note: "Day 7 number is a measurement cohort, not a trigger condition" to head off future confusion.
- 🟡 **Daily Check-In format (modal vs full-screen)** — UX §5.3 / §4.2 explicitly call this out as a GAP (`GAP-N02`). This matches the PRD silence flagged in Step 1. UX correctly defers rather than inventing — no misalignment, but the GAP is real and must be resolved before Sprint 5 (E5).
- 🟡 **Anonymous Mode confirm modal (S-030)** — UX §4.1 marks "(implied) confirm перед активацією" and §5.8 says "Implied confirm modal — GAP, не явно у PRD". UX correctly flags this as inferred. PRD line 1801 only specifies the toggle and the banner, not a confirm step. **UX inferred a screen the PRD doesn't specify** — needs product decision (likely keep, but make explicit).
- 🟢 **Air-Alarm visual differentiator** — UX §5.6 / `GAP-AAM` correctly flags absence. No drift.
- 🟡 **EPDS Q10 ≥1 escalation** — UX §5.7 says "Q10 ≥1 → IMMEDIATE escalation regardless of total score". PRD architecture §3.2 says "q10_score > 0 → негайний escalation". Both consistent. **But:** UX adds "Якщо мама refuses цe питання — total score обмежується, рекомендація завершити пізніше" (§5.7) — this is **UX-inferred behaviour with no PRD source**. Needs product confirmation or removal.
- 🟡 **Conversation auto-finalize timer** — UX §5.4 says "якщо мама не пише 6 годин → next message створює нову conversation". This aligns with E2-S8 (PRD) but contradicts the glossary entry (line 141: "не часовий, а thread-based — продовжується доки мама не почне нову розмову"). This is **a known PRD internal contradiction** (already in Step 2). UX picked the 6-hour side; flag for product resolution.
- 🟢 **Free-Tier carve-outs (Air-Alarm unlimited, red-flag unlimited, crisis 24h waiver)** — UX §5.9 / §11.15 matches PRD E8-S2 (line 2482, 2488). Clean.
- 🟡 **Account-deletion 7-day grace period** — UX §5.10 specifies the flow in concrete detail (S-102 → S-103 → cron day-8 hard delete + email confirmation). PRD line 1057 mentions "grace period 7 днів" and line 1061 mentions the "Скасувати видалення" option, but **PRD never specifies the day-8 hard-delete cron, the confirmation email, or which tables cascade**. UX has extrapolated beyond the PRD. This overlaps with `MISSING-005` (Step 3) — UX has effectively *designed* the missing requirement; product should bless it.
- 🟢 **Russian language policy** — UX §3.2 / §10.1 perfectly tracks PRD §12.3.
- 🟢 **Tone-of-voice rules** — UX §3 and §11 are a clean reflection of PRD §12.1–§12.6.

**Net:** No UX claim *contradicts* the PRD. UX has clearly marked everywhere it inferred (every `GAP-*` ID). Three places where UX inferred behavior worth promoting to explicit PRD ACs: anonymous-mode confirm modal copy, EPDS Q10 refusal handling, account-deletion cascade + email.

### B. UX ↔ Architecture Alignment (per UX flow)

| UX Flow | Architecture Support | Status | Notes |
|---|---|---|---|
| §5.1 First-time onboarding | API endpoints implied (`POST /api/v1/auth/otp/...`, `POST /api/v1/children`); architecture §3.2 covers child profile + onboarding REST | ✅ | OTP rate-limiting (UX: "3 fail → block 15 хв") is implied by arch §7.1 rate-limit "10/hour для auth" but not the 3-fail lockout specifically. Minor. |
| §5.2 Returning user | JWT 30-day + refresh tokens (arch §7.1); silent refresh — implied | ⚠️ | Architecture covers JWT but **says nothing about silent-refresh client behavior** or the "token revoked" reason copy path. Client-side concern; minor. |
| §5.3 Daily check-in (push 14:00 local-time) | Notification Service "push scheduling" (arch §4.2); BullMQ (arch §5.1) | ❌ | **CRITICAL GAP: architecture does NOT describe per-user-timezone scheduling.** PRD line 1920 explicitly says "Якщо мама у timezone не UTC+2 — push сходиться на її local time", and PRD schema (line 3565) has `daily_checkin_time TIME DEFAULT '14:00:00'` but no `timezone` column on `users`. Architecture §4.2 says only "Push scheduling" without describing the scheduler model (per-user cron job? bucketed worker? how to handle DST?). This is implementation-blocking for E5. |
| §5.4 AI conversation main loop (streaming 50–80 char/s) | Arch §3.1 step 8 "SSE"; §4.2 "Стрімінг через Server-Sent Events"; §5.3 "AI message endpoint повертає SSE stream" | ⚠️ | Architecture commits to SSE but **does not commit to a token-rate or backpressure model**. UX §6.6 specifies 50–80 char/s typing animation; if backend chunks arrive faster than that, the *client* throttles — arch needs to acknowledge this is a UI concern, not server. Architecture §13 already lists "[GAP: Streaming connection scale]" — UX makes this gap more urgent. |
| §5.4 Quick-reply chips (inline with AI response) | None | ❌ | **Architecture does NOT mention `suggested_replies` as a response field.** PRD E2-S11 AC #2 (line 1081) requires LLM to return `suggested_replies: string[]` as part of AI response, and PRD line 3464–3465 specifies `[SUGGESTIONS]: ["text1","text2","text3"]` in the prompt protocol. Arch §4.2 "AI Service" lists composition responsibilities but never enumerates the *response* shape that includes the suggestions field. Implementation-blocking for E2-S11. |
| §5.4 Offline message read + queued send (E2-S14) | Arch §4.2 "Offline-first для останніх 50 розмов; queued sending з auto-sync"; §6.4 "Local cache 100 MB SQLite + 50 MB media" | ⚠️ | Architecture **names** the capability but **does not describe sync logic, conflict resolution, or what `client_message_id` does in the dedup path** (which is named in schema §5.2 but never tied to a deterministic sync algorithm). PRD line 1181 mentions watermelondb as *optional*. UX §5.4 + `IX03` (background during streaming) need this explicit. |
| §5.5 Red-flag escalation | Arch §4.2 "Red-Flag Service" + §3.1 step 7 + `escalations` table with hashed user_id | ✅ | Layered rule + Claude Haiku classifier, escalation block injection, audit-only schema — all match UX §5.5 cleanly. |
| §5.6 Air-Alarm Mode (p95 ≤2s) | None | ❌ | **CRITICAL GAP: architecture does NOT mention Air-Alarm Mode anywhere.** No mention of the ≤2s latency commitment, no cached air-alarm content path, no dedicated routing (e.g., bypassing some classifier/RAG stages to hit the budget), no keyword pre-classifier. PRD E7-S1/S2/S3 + line 2270 "Latency p95 для air-alarm mode: ≤2 секунди" — a hard performance commitment. Architecture's §6.1 performance budget lists "Full AI response p95 ≤ 8 seconds" but never carves out air-alarm. Implementation-blocking for E7. |
| §5.7 EPDS screening (result text static, not LLM-generated) | Arch §3.2 names `POST /api/v1/epds/results` endpoint and §5.2 schema notes `q10_score` for fast trigger | ⚠️ | Architecture treats EPDS as a data-write + escalation trigger, but **never enumerates a static-content service or distinguishes "static interpretation text" from AI-generated content** in the routing model. UX §5.7 / §11.7 mark static-text-per-range as a hard safety rule. Without an explicit content-service path, an engineer could accidentally route EPDS result text through the AI Service. Architecture needs an EPDS-result content table or hardcoded i18n bundle. |
| §5.8 Anonymous Mode (24h auto-delete) | Arch §7.2 "`is_anonymous=true`, Memory Service НЕ зберігає atomic facts" | ❌ | **Architecture does NOT describe the 24h deletion cron** or any `delete_after` / `auto_delete_at` column on `conversations`. PRD E4-S10 AC #4 (line 1807): "Через 24 години — hard delete всіх messages цього conversation (cron job)". Schema in PRD §13.2 has `is_anonymous BOOLEAN` (line 3610) but no `expires_at` field. Architecture's §13 already flags "[GAP: Anonymous-mode threat model]" — UX §5.8 makes this much more concrete: needs (a) `expires_at` column, (b) hourly cron job, (c) PostHog event-suppression rule, (d) log-masking rule. None of these four are in architecture. |
| §5.9 Paywall & Trial | Arch §4.2 Payment Service + RevenueCat webhook flow §3.2 | ✅ | Standard RevenueCat path. UX-side promo-code input is covered by E8-S10. |
| §5.10 Account deletion (7-day grace period) | Arch §5.2 "Усі основні сутності мають `deleted_at TIMESTAMP` для soft-delete + grace-period видалення (GDPR Art. 17)" | ⚠️ | Architecture acknowledges soft-delete + grace concept but **does not commit to a 7-day duration, a cron job, or the cancellation flow**. Architecture's own §13 flags "[GAP: Detailed retention policy]" — UX §5.10 has effectively designed the missing piece. Needs (a) explicit 7-day grace_until column or computed, (b) day-8 hard-delete cron in BullMQ, (c) confirmation-email job. None enumerated. |
| §5.11 Memory management (Memory UI CRUD) | Arch §4.2 "Memory Service — Family memory CRUD, embedding, retrieval"; PostHog events `memory_viewed`, `memory_fact_edited`, `memory_fact_deleted`, `memory_wiped` | ❌ | **The word "CRUD" appears in the module table but architecture §5.3 (API contracts) enumerates only AI message + EPDS + subscriptions + export/delete endpoints — there is no `GET/PATCH/DELETE /api/v1/memory/facts/*` surface listed.** UX §5.11 + §4.1 (S-040 to S-043) and PRD E3-S5 explicitly require user-facing read, edit, delete, wipe-all. This is the **main differentiator vs ChatGPT** per UX §2.1 (Olena persona). Architecture must enumerate a Memory CRUD API surface beyond what AI Service consumes internally. Implementation-blocking for E3-S5. |
| §5.12 Restore purchase | RevenueCat `restorePurchases()` covered by Payment Service | ✅ | Standard. |
| §5.13 Remote device lock (web) | Architecture has no entry for `tyavatyaka.com/account/lock` web surface | ❌ | **Architecture is mobile-app-only and never mentions a marketing/account web property.** PRD E1-S11 requires `tyavatyaka.com/account/lock` as a web page that revokes all JWT/refresh tokens. UX §4.1 lists W-001 through W-005 web surfaces (Terms, Privacy, Remote lock, Web checkout Phase 2, Marketing). Architecture §2 says "Mobile App — єдиний канал доступу для користувачок у MVP. Веб-клієнт не передбачений (Phase 2+)" — this **contradicts** the E1-S11 requirement and the legal/privacy pages (which must exist on the web per Apple/Google policy). Architecture needs a minimal web surface: at least static legal pages + the lock endpoint. |

**Score:** 4 ✅ / 5 ⚠️ / 5 ❌ across 14 flows. The five red items are the load-bearing implementation blockers.

### C. Architecture-side gaps that UX makes urgent

These are gaps already known to architecture (§13 "Known Gaps") OR new gaps surfaced by UX. Severity reflects UX's pressure on each.

- 🔴 **Per-user-timezone push scheduling** (surfaced by UX §5.3 Daily Check-In). Not in architecture's §13 gap list. PRD spec is explicit (line 1920); schema has `daily_checkin_time` but no `timezone`. Implementation blocker for E5-S2.
- 🔴 **Air-Alarm Mode dedicated path + ≤2s budget** (surfaced by UX §5.6). Not in architecture at all. PRD §E7 + line 2270 commits the p95. Architecture's §6.1 budget table has no air-alarm row. Implementation blocker for E7.
- 🔴 **Memory CRUD API surface** (surfaced by UX §5.11 / §4.1 S-040). Architecture mentions "CRUD" but enumerates no endpoints. PRD E3-S5 is the main differentiator vs ChatGPT (UX §2.1). Implementation blocker for E3-S5.
- 🔴 **Anonymous-mode 24h auto-delete cron + schema column** (surfaced by UX §5.8). Architecture §13 already lists "[GAP: Anonymous-mode threat model]" but UX concretizes 4 sub-gaps: `expires_at` column, hourly cron, PostHog event suppression, log masking. Implementation blocker for E4-S10.
- 🔴 **`suggested_replies` field in AI response contract** (surfaced by UX §5.4 / §7.3). Not in arch; PRD requires it. Implementation blocker for E2-S11.
- 🟡 **Account-deletion 7-day grace + day-8 cron + confirmation email** (surfaced by UX §5.10). Overlaps with existing readiness `MISSING-005`. Architecture §13 "[GAP: Detailed retention policy]" — UX has effectively designed this; needs bless + schema commit.
- 🟡 **EPDS static-text content service** (surfaced by UX §5.7 / §11.7). Architecture treats EPDS as data-write; needs explicit "static localized content bundle, never routes through AI Service" rule.
- 🟡 **Marketing/account web surface (`tyavatyaka.com/*`)** (surfaced by UX §4.1 W-001…W-005 + flow §5.13). Architecture says "web client not in MVP" — contradicts E1-S11 lock page + legal-pages requirement. Needs at minimum a static-pages + lock-endpoint plan.
- 🟡 **SSE backpressure / client-side typing throttle** (surfaced by UX §5.4 / §6.6). Architecture §13 has "[GAP: Streaming connection scale]"; UX adds the 50–80 char/s rendering constraint as a client-side spec.
- 🟡 **Offline sync conflict-resolution + `client_message_id` dedup algorithm** (surfaced by UX §5.4 / E2-S14). Architecture names the capability but no algorithm.

### D. NFR-side alignment

- 🔴 **Latency for chat send → typing-start (UX "feels instant")** — UX implies sub-second visual feedback via optimistic update (§7.1) and typing indicator before first token (§5.4 / §6.6). Architecture §6.1 commits to "Time to first AI token p95 ≤ 3.5 секунди" — that's the *first AI chunk*, not the *typing-indicator render*. Architecture **does not specify a separate budget for the optimistic-update render** or for the `ai_typing` SSE event arrival. Recommend adding NFR: "Typing-indicator displayed within p95 ≤ 300 ms of `send` tap (client-side optimistic)" and "First `ai_typing` SSE event within p95 ≤ 500 ms of request".
- 🔴 **Air-Alarm p95 ≤2s** — UX §5.6 / PRD line 2270 commit; architecture §6.1 NFR table has no air-alarm row. Must add as a dedicated NFR-PERF entry.
- 🟡 **A11y enforcement (16px font, ≥44dp tap targets, SOS ≥60dp)** — UX §6.7 / §9 list these as concrete requirements with PRD §10.6 backing. Architecture §6.6 lists WCAG AA but **specifies no enforcement mechanism**: no lint rule, no `react-native` accessibility-jest-matcher, no design QA gate in §8.4 (Quality gates) CI checklist. Recommend adding to §8.4: "A11y check: minimum tap target ≥44×44dp, SOS ≥60×60dp, text scale renders to 200% without truncation".
- 🟡 **i18n: no Russian UI + AI never replies RU even on RU input** — UX §3.2 / §10.1–§10.3 commit; architecture §6.7 has "НЕ використовувати RU мову в UI" + "AI ніколи не відповідає RU". Aligned. BUT: architecture does not describe **how the AI Service enforces** the "never reply RU" rule (system prompt? post-generation language detector? guardrail?). Recommend: explicit guardrail step in AI Service §4.2 — a language-detection post-process that rejects/retries RU output.
- 🟡 **i18n: code-switch input tolerance** — UX §3.2 / §10.3. Architecture is silent on how the AI Service handles mixed-language input. Mostly a prompt-engineering concern, but worth a one-line note.
- 🟢 **Color contrast ≥4.5:1** — UX §9.1 + arch §6.6 aligned.
- 🟢 **Offline cache 100 MB + 50 MB media** — UX §6.4 implied / arch §6.4 aligned.

### Warnings

- ⚠️ **Five red architecture gaps (timezone push, Air-Alarm path, Memory CRUD API, Anonymous 24h cron, `suggested_replies` field) must be closed before Sprint 1 plans them in**, otherwise the corresponding stories (E5-S2, E7-S1/S2, E3-S5, E4-S10, E2-S11) will block on architecture mid-sprint.
- ⚠️ **Architecture vs PRD contradiction on web surface**: arch §2 says "no web client in MVP"; PRD E1-S11 and Apple/Google legal-page requirements need a web surface. This is a contradiction the readiness report did not catch in Step 1 (the original sharding-inconsistency list flagged mobile-related items only).
- ⚠️ **EPDS routing risk**: without an explicit "static content, never AI Service" rule in architecture, the safety guarantee in UX §11.7 / PRD E6-S3 depends on developer discipline alone. This is exactly the failure mode regulators look for in mental-health apps. Recommend hard-coding via separate content module.
- ⚠️ **The Memory UI gap is the most strategically dangerous one**: UX §2.1 names it as Olena's conversion lever (the differentiator vs her existing ChatGPT Plus subscription). If architecture ships only the internal-retrieval Memory Service and the user-facing CRUD endpoints get deferred, the product loses its primary positioning.

---

## Step 5 — Epic Quality Review

**Status:** complete

**Severity counts:** 🔴 critical: 6 · 🟠 major: 9 · 🟡 minor: 11

### A. User Value Focus (per epic)

Every MVP epic frames its goal as a user outcome (mom can do/get X), not as a technical milestone. None of the 10 epics carry titles like "Setup Database" or "API Development." E10 is the only enabler-shaped epic and is appropriately scoped/justified (foundation for UA UI today, EN-readiness tomorrow).

| Epic | User-centric? | Verdict | Notes |
|---|---|---|---|
| E1 — Onboarding та профіль дитини | ✅ | Pass | Goal: mom creates profile in ≤7 min so AI has context. Metrics tied to completion + first-conversation rate. |
| E2 — Conversational AI Chat | ✅ | Pass | Goal: mom writes anxiety → empathetic, contextual response in ≤3.5s. Core value. |
| E3 — Persistent Family Memory | ✅ | Pass | Goal: AI remembers — explicit "moat vs ChatGPT" framing. User-visible via Memory UI (E3-S5). |
| E4 — Red-Flag Detection та ескалація | ✅ | Pass | Goal: detect crisis, route to free UA resources. Direct safety value. |
| E5 — Daily 5-min Check-In | ✅ | Pass | Goal: form habit, give AI signal. User-facing flow. |
| E6 — EPDS Скринінг | ✅ | Pass | Goal: mom gets validated screening with clear interpretation. |
| E7 — Air-Alarm Playbook | ✅ | Pass | Goal: mom at 2am during air alarm gets immediate actionable script. UA-specific differentiator. |
| E8 — Платежі і Subscription | ✅ | Pass | Monetization but framed around mom paying easily via Apple/Google/monoPay. |
| E9 — Temperament Quiz | ✅ | Pass | Goal: mom gets insights about child individuality. |
| E10 — Bilingual UA+EN Architecture | ⚠️ | Enabler-with-justification | Enabler epic (i18n plumbing). Justified: 100% UA strings depend on it, and Phase 3 EN launch demands the architecture-from-day-1 discipline. Acceptable as MVP enabler. |

**Verdict:** No technical-milestone violations. Clean pass.

### B. Epic Independence

The dependency graph is **mostly sequential**, but several forward/cross-epic dependencies break clean independence:

| Dependency | Direction | Severity | Notes |
|---|---|---|---|
| **E1-S10 (Aha welcome message) → E2 + E3** | Forward (S1 needs S2+S3) | 🔴 critical | Already flagged in Step 1. E1-S10 cannot ship in S1 as written; needs stub OR sprint reassignment. |
| **E3-S6 (onboarding seed facts) → E1-S6/S7/S9** | Backward (correct direction, but E3 is in S2/S3, E1 in S1) | 🟠 major | E3-S6 must be scheduled AFTER E1 completes — implies an E3 sub-task lands in S1 alongside E1. Sprint plan doesn't break this out. |
| **E5-S5 (mood→EPDS suggestion) → E6** | OK by sprint order (S5 needs S4 done) | 🟡 minor | Coordination risk only. |
| **E6-S3 (EPDS Q10 escalation) → E4-S5** | Both in S4 | 🟠 major | Tight intra-sprint coordination needed; safety-critical handoff. |
| **E8-S2 (Free Tier limits) → E2 + E5 + E6 + E7** | OK by sprint order (S5 needs S2-S4 done) | 🟡 minor | If E4 slips, E8-S2 carve-outs (crisis waiver, air-alarm unlimited) cannot be implemented. |
| **E7-S2 (Air-Alarm templates) → E3-S8 (RAG)** | Both have S4/S2-S3 timing | 🟠 major | E7-S2 air-alarm templates served from RAG. E3-S8 is itself the highest-risk, biggest story. If RAG slips, air-alarm content has no source-of-truth backend. |
| **E10 i18n → all UI epics** | OK (E10-S1 in S1) | 🟢 clean | E10 is correctly front-loaded so every later UI story can use `t('key')` from day 1. |
| **E2-S13 (AI summary, P2) ← E2-S9 list of conversations** | Forward consumer dependency | 🟡 minor | If E2-S13 is cut, E2-S9 list has no titles. Step 2 already flagged. |

**Verdict:** The graph is workable, but E1-S10's forward dependency is a 🔴 blocker for the S1 plan and needs a PM decision (stub vs reschedule).

### C. Story Sizing & Independence

#### Oversized stories (≥8 SP requiring split scrutiny)

| Story | SP | Verdict | Recommendation |
|---|---|---|---|
| **E3-S8** RAG sources | 13 | 🔴 split | Spans 3 distinct workstreams: (a) `knowledge_base` schema + ingestion script, (b) content licensing + chunking pipeline per source (Komarovsky/МОЗ/UNICEF/Ройз/Лутська/EPDS), (c) retrieval API + attribution rendering. Recommend splitting into E3-S8a (RAG infra + schema, 3 SP), E3-S8b (content load per source, 5 SP), E3-S8c (retrieval+attribution, 5 SP). Also has highest external-dep risk (legal). |
| **E2-S5** System Prompt | 8 | 🟠 review | Stays as one story — the integration is monolithic by design (one prompt file). But ACs should add a "Scientific Advisor sign-off complete" gate so the 8 SP doesn't hide blocking review. |
| **E2-S6** Gemini integration | 8 | ✅ keep | Vendor integration with streaming, safety filters, history format — coherent unit. |
| **E3-S2** Extraction worker | 8 | ✅ keep | Async worker + JSON parse + embedding + upsert — coherent. Consider splitting fact-conflict-resolution to a follow-up if it slips. |
| **E3-S3** Retrieval | 8 | ✅ keep | Embedding + pgvector + re-ranking — coherent. |
| **E4-S3** LLM classifier | 8 | ✅ keep | Single classifier integration; safety-critical so consolidation reduces gap risk. |
| **E4-S5** Escalation modal | 8 | 🟡 review | UI + per-category logic + modal-over-modal handling. ACs are dense but split possible (modal infra vs per-category content). Leave for now; flag for refinement. |
| **E4-S9** Test dataset + regression | 8 | 🟠 split | Dataset preparation (200 phrases, dual-labeled, advisor consensus) IS a deliverable separate from automated CI integration. Recommend E4-S9a (dataset curation, owned by Safety Lead — likely 3 SP) and E4-S9b (CI integration + threshold gates, 5 SP). Also overlaps with `MISSING-002` from Step 3. |
| **E7-S2** Air-Alarm templates | 8 | ✅ keep | Content-heavy story with 5 scenarios; appropriate as L. |
| **E9-S1** Quiz scoring rubric | 8 | ✅ keep | Validated quiz content + scoring matrix — coherent. |
| **E8-S3** Apple Pay | 8 | ✅ keep | RevenueCat + StoreKit + receipt validation + webhook — coherent integration. |

#### Forward dependencies (story cannot be tested independently in its planned sprint)

- 🔴 **E1-S10** depends on E2 + E3 (see Section B).
- 🟠 **E3-S6** depends on E1 completing — but E3 is planned in S2/S3.
- 🟠 **E7-S2** depends on E3-S8 (RAG) being live.
- 🟡 **E6-S3** depends on E4-S5 (same sprint S4 — tight coordination).
- 🟡 **E8-S2** depends on E2/E4/E5/E6/E7 (sprint order OK).

#### Under-specified stories (AC list < 3 items, or vague)

- **E1-S9** (3 ACs, plus a "see E9" pointer) — intentional stub per Section 10.1. Acceptable but flag in dev handoff.

#### Over-specified stories (AC list > 10 items)

- **E1-S3** has 12 ACs — dense but each is testable; not a true overspecification, just thorough OTP coverage. Acceptable.
- **E4-S5** has 4 main ACs but nested bullets push it to ~15 sub-conditions. Splitting modal infra vs content could simplify QA.

#### Under-tracked granular stories (1–2 SP, possibly too granular)

- **E1-S1** (2 SP), **E1-S12** (2 SP), **E5-S7** (2 SP), **E6-S6** (2 SP), **E6-S7** (2 SP), **E8-S8** (2 SP), **E9-S5** (2 SP), **E10-S4** (2 SP) — all genuinely standalone units. Granularity is fine.

### D. Acceptance Criteria Quality

Sampled 17 stories across all 10 epics and both risk tiers. Overall AC quality is **high**: numbered, specific, frequently include exact copy strings, status codes, latency targets, and edge cases. The PRD's numbered-statement style is substantively given/when/then — most ACs do specify trigger + system response.

| Story | AC count | Testable? | Specific? | Error/edge coverage | Verdict |
|---|---|---|---|---|---|
| E1-S1 Splash | 6 + 3 edge | ✅ | ✅ (exact copy, 1.5s timing) | ✅ (no internet, returning, expired JWT) | 🟢 Strong |
| E1-S3 OTP | 12 + 3 edge | ✅ | ✅ (regex, 6 digits, 30/90 day TTL, rate-limit) | ✅ | 🟢 Strong |
| E2-S3 POST messages | 8 + 2 edge | ✅ | ✅ (SSE event names, idempotency contract) | ✅ (503, 403, fallback) | 🟢 Strong |
| E2-S6 Gemini | 8 + 2 edge | ✅ | ✅ (model, temp, max tokens, BLOCK levels) | ✅ | 🟢 Strong |
| E3-S5 Memory UI | 7 + 2 edge | ✅ | ⚠️ (categories listed but no copy strings for empty state, edit textarea limits) | ⚠️ (no error path for failed save) | 🟡 Add: empty-state copy, edit char limit, save-failure copy |
| E3-S8 RAG sources | 5 + 2 edge | ⚠️ | ⚠️ (sources listed but per-source licensing status and rollback if Komarovsky denied not specified as testable AC) | ⚠️ | 🟠 Rewrite: per-source acceptance criteria; explicit fallback if Komarovsky unlicensed; chunk size as a testable assertion |
| E4-S2 Rule-based | 5 + 2 edge | ✅ | ✅ (Levenshtein ≤2, regex trie, test set ≥200) | ✅ | 🟢 Strong |
| E4-S3 LLM classifier | 7 + 2 edge | ✅ | ✅ (confidence thresholds 0.5/0.7, p95 800ms) | ✅ | 🟢 Strong |
| E4-S7 SOS button | 4 + 2 edge | ✅ | ✅ (60×60dp tap zones, always visible) | ✅ | 🟢 Strong |
| E4-S8 Disable AI followup | 3 + 1 edge | ⚠️ | ❌ Specifies prohibitions ("don't ask leading questions") with no measurable test surface. No turn limit for `RED_FLAG_MODE: TRUE` (already flagged in Step 2 PRD concerns). | ⚠️ | 🔴 Rewrite: add testable exit condition (e.g., "RED_FLAG_MODE clears after N=5 user turns OR explicit user signal X") and add an automated test for "AI response does not contain 'Why do you feel that way?' or equivalent" sample list. |
| E5-S3 Streak gamification | 5 + 1 edge | ✅ | ⚠️ (milestones listed; copy for each not all specified) | ✅ | 🟡 Minor: enumerate copy per milestone |
| E6-S1 EPDS questions | 5 + 1 edge | ✅ | ✅ (10 questions, 0-3 scoring, Q10 trigger ≥1) | ✅ | 🟢 Strong |
| E7-S2 Air-Alarm templates | 4 + 1 edge | ⚠️ | ⚠️ (5 scenarios named but template content not in AC; relies on "RAG-based" without test surface) | ⚠️ | 🟡 Add: per-scenario AC with verifiable content checkpoints (e.g., "Scenario 1 response includes 'правило двох стін' string") |
| E8-S2 Free Tier limits | 3 + 1 edge | ✅ | ✅ (5 msg/week, 1 EPDS/month, 10 facts) | ⚠️ Crisis override declared but no AC for HOW the system detects "in crisis" to apply 24h waiver | 🟡 Add: testable trigger for crisis override |
| E8-S5 monoPay | 4 + 2 edge | ⚠️ | ⚠️ AC #4 contains a kill-switch ("MAY violate Apple policy — defer to Phase 2") without a defined decision-gate or fallback story. Same finding as Step 2. | ⚠️ | 🔴 Rewrite as decision-gated story: AC #0 = "Legal sign-off received OR story moves to Phase 2 backlog" before any other AC. |
| E9-S1 Quiz scoring | 4 + 1 edge | ✅ | ✅ (8 questions enumerated) | ✅ | 🟢 Strong |
| E10-S2 Language detection | 4 + 1 edge | ✅ | ✅ (header parsing, user pref priority) | ✅ | 🟢 Strong |

**Concrete rewrites recommended:**

1. **E4-S8 AC #1** rewrite: replace prohibition language with measurable exit condition + automated negative-test list. *"After red-flag escalation with category `suicidal_ideation`, the next N=5 AI responses (or until user explicitly signals 'change topic' / new conversation) must NOT contain any phrase from `forbidden_leading_questions.yaml`. Test asserts on each generated response."*

2. **E8-S5 AC** restructure: add AC #0 as a hard gate: *"Legal review delivered explicit YES/NO on monoPay-in-WebView vs Apple Guideline 3.1.1. If NO, this story moves to Phase 2 backlog and is closed in MVP. If YES, ACs #1–4 below apply."*

3. **E3-S8 AC** add per-source acceptance criteria (currently one AC lists 6 sources; should be one AC per source with licensing status, content count, and ingestion checksum).

### E. Database/Entity Creation Timing

**Verdict:** ✅ **Mostly correct** — tables are created in the story that first needs them, not upfront. No "Setup Database" story owns the entire schema. But the architecture (§5.2) gives a holistic DDL view, which suggests centralized migrations even though stories own the columns. This dual reality should be reconciled.

| Table | Owning story | Verdict |
|---|---|---|
| `users` | E1-S3 (implicit — POST /auth/otp creates user) | ⚠️ Not explicitly in an AC. Recommend adding to E1-S3 AC: "creates users row on first successful OTP verify". |
| `user_consents` | E1-S4 (mentioned in Технічні нотатки) | ⚠️ Implementation note only, not AC. |
| `children` | E1-S6 (explicitly: "БД `children`: id (UUID), user_id, name, dob (DATE), gender (enum), is_first_child (bool)") | ✅ Strong |
| `conversations` + `messages` | E2-S3 (implicit via endpoint contract; explicit `conversations.finalized_at` in E2-S8, `client_message_id` in E2-S3) | ⚠️ Schema created across multiple stories; needs an explicit "schema migration M01" AC. |
| `family_facts` | E3-S1 (entire story IS the schema, with full DDL) | ✅ Strong — exemplar |
| `knowledge_base` | E3-S8 (explicit schema in AC #1) | ✅ Strong |
| `escalations` | E4-S6 (explicit columns listed) | ✅ Strong |
| `daily_checkins` | E5-S1 (Технічні нотатки: "daily_checkins(user_id, child_id, date, mood_1to5, note, created_at)") | ⚠️ Implementation note only, not AC. **Also missing**: `timezone` column on users for per-user push (flagged in Step 4 as 🔴). |
| `epds_results` | E6-S3 (Технічні нотатки) | ⚠️ Implementation note only. `q10_score` column architecture-mentioned but no story AC. |
| `subscriptions` | E8-S3 (RevenueCat webhook → schema implied) | ⚠️ Not explicitly in AC. Recommend explicit DDL. |
| `notifications_paused_until` field | E5-S6 (Технічні нотатки) | ⚠️ Implementation note only. |
| `user_devices` (FCM/APNs tokens) | E1-S8 (mentioned in AC #3) | ✅ OK |
| `revoked_tokens` | E1-S11 | ✅ OK |

**Gap pattern:** the project consistently puts schema in "Технічні нотатки" rather than ACs. This means QA has no testable criterion for "table exists with expected columns." Recommend a Definition-of-Done amendment: *"Any story introducing a table or column must include an AC that names the migration file and the expected schema."*

**Missing migration framework story:** 30+ tables are created over MVP, but no story owns the migration tooling (knex/Prisma/squirrel) setup. Recommend a new S0 story (see Section F).

### F. Starter Template & Setup Story

**Verdict:** 🔴 **Missing.** The PRD §6.5 / epics §4 sprint plan lists S0 as "Setup, design system, infra" with deliverables "Project repo, CI/CD, design tokens, Figma library" — but **no stories are enumerated for S0**. The 85 stories all live in S1–S5. This means S0 has no Definition of Done, no acceptance criteria, and no assignable scope.

The architecture is explicit about the tech stack (React Native + Expo SDK 51, Fastify, RDS PostgreSQL + pgvector, RevenueCat, Datadog, Terraform 1.7+, GitHub Actions). For greenfield, this absolutely requires setup stories.

**Recommended new S0 epic ("E0 — Project Setup & Infrastructure") with at minimum:**

| Story | SP | Notes |
|---|---|---|
| E0-S1 — Bootstrap mobile app from Expo SDK 51 template | 3 | `npx create-expo-app -t expo-template-blank-typescript`, Zustand, react-i18next |
| E0-S2 — Bootstrap backend monorepo (Fastify + TypeScript) | 3 | Pino logging, Fastify-SSE, Anthropic/Gemini/OpenAI SDKs installed |
| E0-S3 — Database + migration framework setup | 5 | RDS Postgres 16 + pgvector extension, migration tool (e.g., node-pg-migrate or Prisma), seed data infrastructure |
| E0-S4 — CI/CD pipeline (GitHub Actions) per architecture §8.3 | 5 | Lint, unit test, integration test (Postgres docker + mocked LLM), red-flag regression hook, Snyk/ZAP scan, EAS Build |
| E0-S5 — Terraform IaC + AWS Frankfurt skeleton | 5 | VPC, ALB, ECS Fargate task definitions, RDS Multi-AZ, ElastiCache Redis, S3 buckets |
| E0-S6 — Secrets management (AWS Secrets Manager / Parameter Store) | 3 | Architecture §13 flagged this as a known gap |
| E0-S7 — BullMQ + Redis cron scaffolding (consolidates `MISSING-001` from Step 3) | 3 | Required by E2-S10, E3-S7, E4-S10, E5-S5, E8-S6, E4-S4 |
| E0-S8 — Design system + design tokens (Figma → code) | 5 | Listed in sprint plan deliverable but no story |
| E0-S9 — Sentry + Datadog + PostHog instrumentation hooks | 3 | Architecture §9 lists tools, no story owns wiring |

**Estimated E0 total: ~35 SP** — fits one sprint (S0) at the 80-120 SP team velocity envelope.

Without these stories, S0 is a "trust the team will figure it out" sprint — high risk of drift, no acceptance gate before S1 starts.

### G. Greenfield Project Indicators

Greenfield checklist:

| Check | Status | Notes |
|---|---|---|
| Initial project setup story | ❌ | See Section F — missing. |
| Dev environment configuration | ❌ | No story owns `.env.example`, local Docker compose, README onboarding for new devs. |
| CI/CD pipeline setup early | ❌ | Architecture §8.3 describes pipeline; no story builds it. |
| Migration framework setup | ❌ | 30+ tables coming over MVP; no migration tooling story. |
| Seed data + fixtures for dev/staging | ❌ | Implied for `cities.json`, `red_flag_keywords.yaml`, `resources.yaml`, `epds_uk_v1.json`, `temperament_quiz_v1.json` but no story owns wiring them into env-specific fixtures. |
| Linting / formatting / TypeScript strict | ⚠️ | DoD §5 mentions "TypeScript/lint errors" as a CI gate; no story sets up the configs. |
| Test framework (Jest, Detox for E2E) | ❌ | Architecture §8.3 mentions; no story. |
| Admin panel (Retool) bootstrap | ⚠️ | Referenced by E2-S12, E4-S6, E8-S10 dependencies but no story stands it up. |
| Web surface for legal pages + remote lock | ❌ | E1-S11 requires `tyavatyaka.com/account/lock`; legal pages required by Apple/Google policies. Architecture says "no web client in MVP" — contradicts. Already flagged in Step 4. |

**Verdict:** 🔴 The greenfield setup work is fundamentally under-storied. Section F recommendations address most of this, but the **web surface** (legal + lock) needs a separate E0-S10 story.

### H. Cross-Epic Quality Concerns

#### Sprint SP load (computed from per-story SP totals)

Per-epic SP totals (re-summed from story list):

| Epic | Stories | SP (computed) | PRD-claimed |
|---|---|---|---|
| E1 | 12 | 45 | ~55 |
| E2 | 14 | 66 | ~95 |
| E3 | 9 | 51 | ~60 |
| E4 | 11 | 58 | ~75 |
| E5 | 7 | 28 | ~35 |
| E6 | 7 | 23 | ~30 |
| E7 | 5 | 22 | ~30 |
| E8 | 11 | 47 | ~70 |
| E9 | 5 | 23 | ~25 |
| E10 | 4 | 13 | ~15 |
| **Total** | **85** | **376** | **~490** |

🟠 **Discrepancy:** PRD claims ~490 SP total; actual sum is 376 SP. Either some stories are missing or the per-epic estimates are inflated. Likely the latter — PM rounded up. Either way, the publicly-stated number is **23% higher than what the story list adds up to**.

**Sprint load (assuming sprint plan):**

| Sprint | Stories in play | Estimated SP | Realistic for 6-8 person team? |
|---|---|---|---|
| S0 | None enumerated (setup work) | 0 (35 if E0 added) | Under-loaded if E0 absent; right-sized with E0 |
| S1 | E1 (45) + E10 mostly (10) | ~55 | ✅ Within 80-120 envelope |
| S2 | E2 first half (33) + E3 first half (25) | ~58 | ✅ Comfortable |
| S3 | E2 second half (33) + E3 second half (26) + E9 (23) | ~82 | ⚠️ At upper end — E9 may slip into S4 |
| S4 | E4 (58) + E6 (23) + E7 (22) | ~103 | 🔴 **Overloaded.** 103 SP, all safety-critical, all needing Scientific Advisor sign-off as DoD gate. Recommend either: split E4 across S3-S4, OR move E7 to S5. |
| S5 | E5 (28) + E8 (47) | ~75 | ✅ Comfortable but assumes S4 finished cleanly |
| S6 | Beta testing | — | OK |
| S7 | Bug bash + launch | — | OK |

🟠 **S4 is the danger sprint.** 103 SP includes 6 critical-risk stories (all of E4 except S11) plus high-risk EPDS clinical content and air-alarm safety content. Scientific Advisor sign-off is gated on this sprint — if advisors aren't contracted by S3 end, S4 cannot complete DoD. Recommend either decomposition or moving E7 (22 SP, 5 stories) to S5.

#### Priority distribution

- **P0 (must-have for launch):** 63/85 stories (**74%**)
- **P1 (important, can defer 1 sprint):** 20/85 stories (**24%**)
- **P2 (nice-to-have):** 2/85 stories (**2%**)

🟡 **High P0 concentration (74%)** suggests possible P0/P1 misclassification. Items worth re-examining (Step 1 already flagged most):
- **E4-S11** (P1) — post-crisis email retention; argue P0
- **E7-S4** (P1) — post-alarm calm-down is THE air-alarm recovery UX; argue P0
- **E8-S10** (P1) — promo codes needed for influencer launch (MVP DoD)
- **E2-S11** (P1) — quick-reply chips: PRD requires `suggested_replies` in AI response contract; this is a core conversational UX, not P1
- **E2-S9** (P1) — conversation history: with E2-S13 cut as P2, history list has no titles

#### Story numbering consistency

✅ All 85 stories use `E{n}-S{m}` format consistently. No drift.

#### Stories vs Architecture mismatches (from Step 4 cross-check)

🔴 Five architecture-side gaps make these epic stories implementable-only-after-architecture-update:
1. **E5-S2** push scheduling — needs per-user timezone schema + scheduler model (architecture silent)
2. **E7-S1/S2** air-alarm — architecture has zero air-alarm path; ≤2s NFR has no carve-out
3. **E3-S5** Memory UI — architecture lists "CRUD" but enumerates no endpoints
4. **E4-S10** Anonymous Mode — architecture missing `expires_at` column + cron + log masking + analytics suppression
5. **E2-S11** Quick replies — architecture missing `suggested_replies` response field contract

These are not epics-doc bugs per se, but they block the corresponding stories from being implementable as written.

### Quality Verdict Summary

The epics document is **substantively strong** — user-centric framing across all 10 epics, dense and testable ACs, mature consideration of safety/edge cases, and consistent ID/format/risk-tagging conventions. The PRD-to-epics extraction preserved fidelity.

However, **it is not yet ready to drive Sprint 1 cleanly.** Three categories of blockers:

1. **Missing S0/E0 setup epic** (~35 SP of greenfield infrastructure work has no stories). Without this, S0 is a black box and S1 starts on unstable ground.
2. **E1-S10 forward dependency on E2+E3** breaks the S1 plan as written — needs stub-vs-reschedule decision.
3. **S4 overload (103 SP of safety-critical work)** with Scientific Advisor sign-off DoD gate creates compound risk if advisors aren't contracted by S3 end.

**Top 3 critical blockers to resolve before Sprint 1 kickoff:**

1. **🔴 Create E0 Setup epic** (~9 stories, ~35 SP) to fill the empty S0 — covers Expo bootstrap, backend bootstrap, DB+migrations, CI/CD, Terraform/AWS, secrets, BullMQ/cron, design system, observability instrumentation. Also folds in `MISSING-001` (cron) from Step 3.
2. **🔴 Resolve E1-S10 forward dependency** — either reschedule to S2 OR rewrite as stub story with E1-S10b (the real AI welcome) in S2.
3. **🔴 Rebalance S4** — either split E4 across S3-S4 or move E7 (22 SP) to S5. Also requires hard commitment from PM that Scientific Advisory Board contracts are signed by end of S3, otherwise S4 cannot pass DoD.

**Secondary fixes (before refinement closes for each sprint):**
- Split **E3-S8** (13 SP RAG) into 3 stories (a/b/c).
- Split **E4-S9** (8 SP regression) into dataset-curation + CI-integration.
- Rewrite **E4-S8 ACs** with testable RED_FLAG_MODE exit condition.
- Restructure **E8-S5 ACs** with explicit legal-review gate AC #0.
- Add **DoD amendment** requiring every table/column-introducing story to name its migration file in an AC.
- Reclassify **E2-S11, E4-S11, E7-S4, E8-S10** from P1 → P0 (each has explicit MVP-DoD or contract-requirement justification).

---

## Step 6 — Final Assessment

**Status:** complete · **Date:** 2026-05-29 · **Assessor:** Claude (bmad-check-implementation-readiness)

---

### Overall Readiness Status

# ⚠️ **NEEDS WORK**

The PRD is substantively excellent — clear vision, dense and testable ACs, mature safety treatment, clinical-grade content policy, real cultural depth. **The project is not READY for Sprint 1 as currently structured**, but the gaps are tractable: ~10–15 focused remediation items across architecture, epics, and PRD reconciliation. Most can be resolved in 1–2 working sessions before sprint kickoff.

**The PRD is NOT in NOT READY territory.** That would mean the vision is unclear, the safety story is missing, or the team can't tell what to build. None of those apply here. What's needed is a remediation pass, not a rewrite.

---

### Findings Inventory (counts across all 6 steps)

| Severity | Architecture/PRD | Epic Quality | UX Alignment | PRD Contradictions | Implied-Unowned Reqs | **Total** |
|---|---|---|---|---|---|---|
| 🔴 Critical | 3 | 6 | 7 | 5 | 4 | **25** |
| 🟠 Major / High | — | 9 | — | — | 5 | **14** |
| 🟡 Minor / Medium | 14 (arch gaps) | 11 | 13 | — | 1 | **39** |
| 🟢 Polish | — | — | 6 | — | — | **6** |
| **Subtotal** | **17** | **26** | **26** | **5** | **10** | **84** |

(Sub-totals are non-exclusive: a finding may appear in more than one category. The "headline" number is **25 critical items** requiring action.)

---

### Critical Issues Requiring Immediate Action (before Sprint 1)

#### Tier 1 — Architectural absences that block specific stories

🔴 **C1. Memory CRUD API surface missing** → blocks E3-S5 and the entire "Memory UI" positioning (the main differentiator vs ChatGPT). *Step 4.*
**Fix:** add API surface to architecture: `GET /v1/memory/facts`, `PATCH /v1/memory/facts/{id}`, `DELETE /v1/memory/facts/{id}` with pagination, plus AC additions to E3-S5.

🔴 **C2. Air-Alarm Mode entirely absent from architecture** → blocks E7-S1, E7-S2; PRD commits to p95 ≤2s but architecture doesn't carry the budget. *Step 4.*
**Fix:** add §6.1 latency row for air-alarm; specify cached air-alarm template store, dedicated routing path, fallback if Gemini latency spikes during alarm.

🔴 **C3. Anonymous-mode 24h auto-delete is half-specified** → blocks E4-S10 launch DoD. *Step 4.*
**Fix:** add `expires_at` column to conversations schema, hourly cron job, log/event masking strategy; architecture must own the deletion runbook.

🔴 **C4. Per-user-timezone push scheduling for E5-S2** → architecture silent. *Step 4.*
**Fix:** specify scheduler service handles per-user TZ; specify behavior for IDPs whose `city` changed (Maria moved Kharkiv → Lviv → potentially Warsaw).

🔴 **C5. `suggested_replies` field missing from AI response contract** → blocks E2-S11 quick-reply chips. *Step 4.*
**Fix:** extend AI response schema in architecture.

🔴 **C6. Web client status contradiction** → architecture says "no web in MVP" but PRD E1-S11 requires `tyavatyaka.com/account/lock` plus legal pages. *Step 4.*
**Fix:** acknowledge a thin web surface exists for MVP (legal pages + lock flow) OR move E1-S11 to Phase 2.

#### Tier 2 — Epics structure violations that prevent clean kickoff

🔴 **C7. No setup epic (E0) — Sprint S0 is a black box** → ~35 SP of greenfield foundation work has no story tracking. *Step 5.*
**Fix:** add **E0 — Foundation & Setup** with ~9 stories: Expo bootstrap, Fastify bootstrap, Postgres+pgvector+migrations, CI/CD, Terraform/AWS, BullMQ+Redis+cron, design system tokens, observability baseline, auth scaffold.

🔴 **C8. E1-S10 forward dependency** → Aha-welcome in S1 needs E2+E3 from S2/S3. *Steps 1, 5.*
**Fix:** stub welcome message in S1 with static text + reschedule the dynamic version to S3 (or rename to E2-S15 / E3-S10).

🔴 **C9. S4 is overloaded AND all safety-critical (~103 SP)** → exceeds team capacity and concentrates DoD risk. *Step 5.*
**Fix:** split E7 (Air-Alarm) to S5; OR move E5 forward to S4 + E7 backward to S5; AND add an explicit Advisor-contract-signed gate to S3 retrospective.

#### Tier 3 — Unowned implied requirements that must get a story

🔴 **C10. Cron/scheduler infrastructure** — 6+ stories depend on it, nobody owns it. *Step 3, also C7.*
**Fix:** assign to E0-S? in the new foundation epic.

🔴 **C11. Red-flag regression test dataset (200 phrases, dual-labeled, advisor consensus)** — deploy-gate prereq with no owner. *Step 3.*
**Fix:** new story E4-S12 owned by Safety Lead, scheduled S4 with hard dependency on Advisory Board contract.

🔴 **C12. Consent re-acceptance modal flow when `consent_version` bumps** — REG-essential but no AC owns it. *Step 3.*
**Fix:** add to E1-S4 or create E1-S13.

🔴 **C13. Medical disclaimer placement audit** — REG-17 says "every appropriate screen"; only E1-S1 + E8-S1 enumerate. *Step 3.*
**Fix:** add cross-cutting AC to DoD checklist OR create a screen-audit story for end of S5.

#### Tier 4 — PRD self-contradictions (must reconcile)

🔴 **C14. Paywall trigger conflict** — §14.2 analytics says "Day 7 return," E8-S1 AC says "after first conversation ≥3 messages." Decision-log entry needed. *Step 1.*

🔴 **C15. EPDS cadence** — E6-S4 (every 4 weeks) vs E6-S5 CON-1 (skip within 14 days) → 2-week gap. *Step 2.*

🔴 **C16. Conversation auto-finalize** — E2-S8 (6-hour timeout) vs glossary (until new conversation). *Step 2.*

🔴 **C17. Free-tier 10-fact memory cap declared in E8-S2 but no enforcement FR in E3.** *Step 2.*

🔴 **C18. monoPay MVP status** — three different positions across §11.6, §15.1, E8-S5. *Steps 1, 2, 5.*

#### Tier 5 — Specific PRD quality fixes

🔴 **C19. E4-S8 (post-red-flag AI mode)** — only 3 ACs, prohibitions are not testable, no exit condition. *Step 5.*
**Fix:** specify turn limit, exit triggers, negative-test phrase list.

🔴 **C20. E3-S8 (RAG, 13 SP — single largest story)** — should split into 3: RAG infra, per-source content load, retrieval+attribution. Composite story risks invisible slip. *Step 5.*

🔴 **C21. E8-S5 (monoPay)** — in-AC kill-switch with no decision gate. Restructure AC #0 = legal sign-off. *Step 5.*

🔴 **C22. NFR-OBS is thin** — lists tools but no quantified SLOs or alert thresholds. *Step 2.*
**Fix:** add SLOs: API uptime 99.5%, p95 latency targets per endpoint, error-rate alert thresholds.

🔴 **C23. Priority distribution audit** — 4 P1 stories appear misclassified for MVP DoD: E2-S11, E4-S11 (post-crisis email), E7-S4 (post-alarm calm-down), E8-S10 (promo codes). *Steps 1, 5.*

🔴 **C24. Sprint plan ↔ dependency conflicts** beyond E1-S10: E6-S3 depends on E4 (both run parallel in S4); E8-S2 depends on E2/E4/E5/E6/E7 done by S5; E3-S8 depends on external partnerships not yet signed. *Step 1.*

🔴 **C25. Story count mismatch** — PRD §6.1 claims "~95 stories, ~450 ACs"; actual is 85 stories, 407 ACs. Small but indicative — number was not re-verified after final scope cut. *Step 2.*

---

### Recommended Next Steps

#### Option α — Remediation Pass (recommended)

Address the 25 critical items above in a focused PRD/Epics/Architecture remediation sprint **before** running `bmad-sprint-planning`. Suggested order:

1. **Day 1 (PM + Tech Lead, ~4 hours)** — Reconcile the 5 PRD self-contradictions (C14–C18). Decision-log each. Update PRD.
2. **Day 1–2 (Tech Lead + Architect, ~6 hours)** — Add the 6 architecture additions (C1–C6) to `architecture.md`. Update PRD where AC-level changes follow.
3. **Day 2 (PM + Tech Lead, ~4 hours)** — Author **E0 — Foundation & Setup** (C7) — ~9 stories with ACs. Resolve C8 (E1-S10), C9 (S4 overload), C10–C13 (unowned implied reqs) by adding stories or AC additions.
4. **Day 3 (PM, ~3 hours)** — Specific story rewrites for C19 (E4-S8), C20 (E3-S8 split), C21 (E8-S5). Priority audit C23. Sprint-plan reconcile C24. Update story-count line C25.
5. **Day 3 (PM + 1 engineer, ~2 hours)** — Re-run readiness check to verify remediation closed the 25 critical items. Iterate any that aren't fully resolved.

**Then** invoke `bmad-sprint-planning` to formalize sprint plan and `bmad-create-story` to start drafting Sprint 1 stories with full context.

**Estimated remediation cost:** ~3 working days, mostly PM + Tech Lead + Architect time. No code yet.

#### Option β — Proceed With Awareness (faster, riskier)

Accept the 25 critical items as known risks logged to `.decision-log.md`, then proceed directly to `bmad-sprint-planning`. The critical items become Sprint 0 backlog or are picked up opportunistically as stories surface them.

**Trade-off:** faster start, but the team will hit each blocker mid-implementation rather than ahead of it. Rework will be more expensive than upfront fixes. Some critical items (C2 Air-Alarm budget, C9 S4 overload, C11 Red-flag test dataset) will cause sprint slippage if unaddressed.

#### Option γ — Hybrid (often the right answer)

Tier the 25 critical items:
- **Fix now (before Sprint 1):** the 6 architectural absences (C1–C6) — these are cheap to specify on paper, expensive to discover during implementation
- **Fix during Sprint 0:** E0 setup epic (C7) — it IS Sprint 0's work
- **Fix during Sprint 1 refinement:** the unowned implied requirements (C10–C13) and the PRD self-contradictions (C14–C18) — surface them in the first sprint retro, fix forward
- **Accept as launch-prep:** the priority audit (C23) and observability SLOs (C22) — handle in S6 (beta) prep

**Recommended.** Best balance of speed and risk for a 4-month MVP.

---

### What's READY today (don't lose this)

- **PRD vision is locked** — wedge, anti-scope, pillars, persona psychographics, business targets all clearly stated. No drift between team members likely.
- **Safety story is exceptional** — AAS guidelines, two-layer red-flag detection, EPDS with Posmontier 2010 translation, anonymous mode, expert-validated content policy. Clinical-grade.
- **Regulatory positioning is sound** — non-SaMD wellness tool, EU data residency, GDPR Art. 17/20 baked in, EU AI Act transparency, App Store guideline awareness, COPPA exclusion reasoned.
- **697 addressable requirements catalogued** with traceable IDs (FR/NFR/REG/SAFE/DOD/CON) — ready for downstream tooling (sprint planning, story creation, story validation, code review traceability).
- **10 epics + 85 stories** with dense ACs, edge cases, technical notes, dependencies — far above the median of greenfield projects entering implementation.
- **3-tier persona psychographics** with concrete "tells" per persona — UX writers and content reviewers have working personas, not aspirational ones.
- **Tech stack is committed and defensible** — Expo / Fastify / Postgres+pgvector / Gemini 2.5 Flash primary + Claude Haiku classifier + GPT-4o-mini fallback. No "we'll decide later" anywhere.

---

### Final Note

This assessment identified **84 total findings (25 critical, 14 major, 39 minor, 6 polish)** across 5 analysis dimensions. The critical items should be addressed before Sprint 1 — most via paper-only changes to `architecture.md`, `epics.md`, and a small PRD addendum. The PRD is fundamentally sound; what's needed is a remediation pass, not a rewrite.

These findings can be used to improve the artifacts, or you may choose to proceed as-is and absorb the rework risk.

**Recommended invocation after this report:** `bmad-help` to see what next step makes sense in context — likely a PRD/epics/architecture edit pass (via `bmad-prd` update intent or direct edits), then `bmad-sprint-planning` once the critical items are closed.

---


