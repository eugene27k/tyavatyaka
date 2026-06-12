import { mockAiProvider } from './mockProvider';
import type { AiProvider } from './provider';

export type { AiContext, AiProvider, ChatTurn } from './provider';
export { buildSystemPrompt } from './provider';

/**
 * Select the active AI provider (E2). Returns the mock until a real LLM is wired
 * + keyed (E2-S6 Gemini primary, E2-S7 GPT-4o-mini fallback). That switch lands
 * here — read the key from env and construct the real adapter; the route never
 * changes because it only depends on the `AiProvider` interface.
 */
export function getAiProvider(): AiProvider {
  // E2-S6: if (loadEnv().GEMINI_API_KEY) return new GeminiProvider(...);
  return mockAiProvider;
}
