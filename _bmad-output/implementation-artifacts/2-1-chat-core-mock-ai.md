# Story 2.1–2.3: Chat core + AI provider seam (mock until LLM keys)

Status: review

<!-- v1.0 2026-06-13 | Epic E2 | Sprint S2 | Backend + mobile. Makes the app runnable end-to-end. -->

## Scope

The product's core loop — a real, runnable chat — built against a **pluggable AI
provider** so the whole app works end-to-end today with a deterministic mock, and
the real Gemini 2.5 Flash (E2-S6) / GPT-4o-mini fallback (E2-S7) drop into the same
interface the moment API keys exist. Delivers the unblocked parts of **E2-S1**
(message list), **E2-S2** (input bar), **E2-S3** (messages endpoint), the **E2-S5**
system-prompt scaffold, and completes the deferred **E1-S10 AC #5** (quick-reply →
first message).

## Acceptance Criteria

- **E2-S3 #2/#3** — `POST /api/v1/conversations/messages` with `{ content (1–4000), conversation_id, client_message_id }`. ✅
- **E2-S3 #4** — `conversation_id: "new"` creates a conversation. ✅ ownership-scoped thereafter (404 on someone else's).
- **E2-S3 #5** — idempotent on `client_message_id` (no duplicate turn). ✅ returns the stored reply with `idempotent: true`.
- **E2-S3 #8 / DEC-PRD-021** — message rate cap. ✅ free-tier **50/day** guardrail → 429 `LIMIT_REACHED` (real per-tier limits are E8).
- **E2-S1** — UI message list with user/AI bubbles. ✅ + auto-scroll.
- **E2-S2** — text input bar (send, multiline, disabled while sending). ✅
- **E2-S5 (scaffold)** — system prompt (tone + safety, UA). ✅ `buildSystemPrompt(ctx)` ready for the real LLM.
- **E1-S10 AC #5** — aha quick-reply becomes the first chat message. ✅

## What was DONE

### Backend (verified: typecheck/lint/130 unit tests/build green)

- [x] **AI seam** (`ai/provider.ts`): `AiProvider` interface (`generateReply(history, ctx)`), `AiContext` (childName / ageMonths / concerns / temperament), `buildSystemPrompt` (UA tone + non-medical safety + crisis line). `ai/index.ts` `getAiProvider()` is the single switch point for the real adapter.
- [x] **Mock** (`ai/mockProvider.ts`): deterministic, concern-aware UA replies (sleep/emotions/feeding/behavior/war) + warm default; personalizes with the child name. Never medical advice.
- [x] **Validation** (`ai/message.ts`, pure): content 1–4000, `conversation_id` = 'new'|uuid, uuid `client_message_id`, optional `child_id`.
- [x] **Route** (`routes/conversations.ts`): idempotency → daily cap → resolve/own conversation → assemble context from the active child (incl. computed `age_months`) → persist user turn → provider reply → persist AI turn → return both. Registered under `/api/v1/conversations`.
- [x] **Tests:** `mockProvider.test.ts` (+5), `message.test.ts` (+7); `chat.integration.test.ts` (gated) — reply on new convo, idempotent repeat, 401 without token.

### Mobile (verified: typecheck/lint/81 tests/format green)

- [x] **`lib/chatApi.ts`** — `sendMessage(content, conversationId)` (snake↔camel, per-send `uuidv4` idempotency key).
- [x] **`screens/MainScreen.tsx`** — real chat: scrollable bubble list, multiline input + send, "Тяватяка пише…" typing indicator, optimistic user bubble, error banner, compact disclaimer footer; seeded with the static welcome; threads `conversation_id` across turns. Auto-sends the aha `opener` once (E1-S10 AC #5).
- [x] **`WelcomeAhaScreen`** — quick-reply now passes `{ opener }` into Main (was a dead reset).
- [x] **Tests:** `MainScreen.test.tsx` (+5) — welcome seed, send → user+AI turns, conversation-id threading, error path, opener auto-send.

## Deferred / honest gaps

- **Real LLM (E2-S6 Gemini / E2-S7 GPT-4o-mini)** — needs API keys (not in this env). The seam + system prompt are ready; `getAiProvider()` is the only place to wire it. **This is the one thing between the mock and a real AI.**
- **Streaming (E2-S4)** — replies are atomic with a typing indicator; SSE typing-animation is the upgrade. No `fastify-sse-v2` yet.
- **Memory/RAG (E3)** — context is just the active child's profile fields; persistent atomic-fact retrieval is E3.
- **Red-flag detection (E4)** — the mock can't detect crisis; the system prompt has a safety frame, but real keyword + LLM classification is E4 (safety-critical, do before any real LLM ships).
- **History view (E2-S9) / conversation finalize (E2-S8) / quick-replies (E2-S11)** — not built; one conversation per session, no history load on launch.
- **Per-tier limits (E8)** — only the single free-tier daily cap is wired (the cost guardrail the PRD flagged); subscription tiers + 250/week paid are E8.
- **Live integration + device run** — Docker-gated / no emulator. Run with `expo start`.

## How to view it (you, on your machine)

```
docker compose up -d postgres                 # backend DB
pnpm --filter backend db:migrate && pnpm --filter backend dev
pnpm --filter mobile start                    # Expo — open in Expo Go / simulator
```
Onboarding → consent → profiles → quiz → aha → **chat** (mock AI replies, personalized by the child name + concerns). Set `extra.apiBaseUrl` to your machine's LAN IP for a physical device.

## Dev Agent Record
### Agent Model Used
claude-opus-4-8 (bmad-dev-story, 2026-06-13)
### Completion Notes List
- The whole point of the seam: the app is fully clickable now, and shipping the real AI is a one-file change (`getAiProvider`) + an env key — no route/UI churn.
- Idempotency + ownership scoping + a cost cap are in from day one (the route is the security/cost-sensitive surface).
- Status `review` — unit-verified; live DB + device + the real-LLM swap + a safety (E4) pass before any real model ships.
### File List
**Created:** backend: ai/{provider,mockProvider,index,message}.ts; routes/conversations.ts; __tests__/{mockProvider,message,chat.integration}.test.ts. mobile: lib/chatApi.ts; __tests__/MainScreen.test.tsx
**Modified:** backend: app.ts (+conversationRoutes). mobile: screens/MainScreen.tsx (chat), screens/WelcomeAhaScreen.tsx (opener), navigation/RootNavigator.tsx (Main param), __tests__/WelcomeAhaScreen.test.tsx
### Change Log
| Date | Version | Change | Author |
|---|---|---|---|
| 2026-06-13 | 1.0 | Chat core (E2-S1/S2/S3) + AI provider seam + mock + cost cap + E1-S10 opener. 130 backend + 81 mobile unit tests green. App runnable end-to-end. Status review. | Claude (Opus 4.8) |
