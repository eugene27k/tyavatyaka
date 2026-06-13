# Story 2.6–2.7: Real LLM adapters (Gemini + GPT-4o-mini) behind a drop-in key

Status: review

<!-- v1.0 2026-06-13 | Epic E2 | Sprint S2-S3 | Backend. "Manually add a key" → real AI. -->

## Why

The chat already runs on a mock provider; this makes the **real AI a config change,
not a code change**: paste a Gemini and/or OpenAI key into `.env` and the chat goes
live. Answers the direct ask — "do we have functionality to manually add a key?"
(before this: no env var existed; now: yes).

## Acceptance Criteria (epics.md §E2-S6/S7 + E2-S3 AC #7)

- **E2-S6 — Gemini 2.5 Flash (primary).** ✅ REST adapter (`generateContent`, `systemInstruction`, user/model roles).
- **E2-S7 — GPT-4o-mini (fallback).** ✅ chat-completions adapter; fallback chain tries Gemini → OpenAI.
- **E2-S3 AC #7 — both unavailable → 503** «Тяватяка зараз перевантажена, спробуй за хвилину». ✅ `AiUnavailableError` → 503 `AI_UNAVAILABLE`.
- **Manual key entry.** ✅ `GEMINI_API_KEY` / `OPENAI_API_KEY` (+ model overrides) in env; `getAiProvider(env)` selects real vs mock automatically. Documented in `.env.example`.

## What was DONE (verified: typecheck/lint/143 unit tests/build green)

- [x] **Env** (`config/env.ts`): optional `GEMINI_API_KEY`, `OPENAI_API_KEY`, `GEMINI_MODEL` (default `gemini-2.5-flash`), `OPENAI_MODEL` (default `gpt-4o-mini`). Absent → mock (zero-config still works).
- [x] **`ai/geminiProvider.ts`** — Gemini REST; key in the `x-goog-api-key` header (not the URL).
- [x] **`ai/openaiProvider.ts`** — OpenAI REST; `Authorization: Bearer`; `max_completion_tokens`; explicit role allowlist.
- [x] **`ai/http.ts`** — `fetch` + AbortController timeout; **every** failure (timeout/network/non-2xx/body-read/parse) → `AiUnavailableError`; error messages never include the URL/headers/key (allowlisted error names).
- [x] **`ai/fallbackProvider.ts`** — Gemini→OpenAI; first success wins; all fail → `AiUnavailableError`; a genuine non-transient bug still propagates.
- [x] **`ai/index.ts`** `getAiProvider(env)` — the single switch point (gemini / openai / fallback / mock).
- [x] **`routes/conversations.ts`** — generates the reply (try/catch `AiUnavailableError` → 503) **before** persisting, so a provider failure leaves no orphan turn.
- [x] **`.env.example`** — documents the keys + where to get them.
- [x] **Tests:** `aiProvider.test.ts` (+13) — provider selection (mock/gemini/openai/fallback), request shape + response parsing (mocked `fetch`), key-in-header (not URL), no-key-leak on 5xx, network-failure → `AiUnavailableError`, fallback order + all-fail + non-transient-rethrow.

## Verification (ultracode, before commit)

A 4-agent Sonnet workflow checked the REST contracts against **current** Gemini/OpenAI
docs and adversarially reviewed the code. Confirmed correct: endpoints, `v1beta`,
`systemInstruction`, user/model roles, response paths, model ids. **Fixes applied
from its findings:**
1. (HIGH) `http.ts` body-read was outside the try/catch → a dropped connection threw a raw `TypeError` that bypassed the fallback → 500 instead of 503. Now all failures are `AiUnavailableError`.
2. (HIGH) Gemini key moved from `?key=` URL param → `x-goog-api-key` header (canonical; keeps the key out of access logs).
3. (HIGH) idempotent-retry returned the *latest* assistant message in the conversation; now returns the reply that actually followed the retried turn (`createdAt > userMsg.createdAt`).
4. OpenAI `max_tokens` → `max_completion_tokens` (canonical) + explicit role allowlist.

## Deferred / honest gaps

- **No live call has been made** — there's no key in this environment. The request/response shapes are doc-verified + unit-tested with a mocked `fetch`; the first real call should be smoke-tested when a key is added (set `GEMINI_API_KEY`, send a chat message, confirm a real reply + that no key appears in logs).
- **Streaming (E2-S4)** — replies are still atomic; SSE is the upgrade.
- **Safety (E4)** — a real model MUST NOT ship before red-flag detection (E4-S2/S3); the system prompt has a safety frame but that's not a substitute.
- **Token-usage accounting / cost telemetry** — only the free-tier daily cap exists; per-request token logging + the $2/mo budget tracking are E8/observability.
- **Retry/backoff** — a single attempt per provider; no exponential backoff on 429/503 yet.

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (impl) + claude-sonnet-4-6 (contract verification + adversarial review, ultracode workflow)
### Completion Notes List
- The whole feature is a config switch: `getAiProvider(env)` is the only place that knows about concrete LLMs, so swapping models or adding a provider never touches the route or UI.
- Key hygiene was treated as a first-class requirement (header auth, no URL/log leakage, allowlisted error names) and verified by a dedicated security-review agent.
- Status `review` — unit + contract verified; a live smoke test with a real key is the one remaining check before "done".
### File List
**Created:** ai/{geminiProvider,openaiProvider,http,fallbackProvider}.ts; __tests__/aiProvider.test.ts
**Modified:** config/env.ts (+LLM keys); ai/{index,provider}.ts; routes/conversations.ts (env-driven provider + 503 + idempotency fix); .env.example
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-13 | 1.0 | Real Gemini + GPT-4o-mini adapters behind env keys; fallback + 503; contract-verified + reviewed. 143 backend unit tests green. Status review. | Claude (Opus 4.8) |
