import type { Env } from '../config/env';

import { createFallbackProvider } from './fallbackProvider';
import { createGeminiProvider } from './geminiProvider';
import { mockAiProvider } from './mockProvider';
import { createOpenAiProvider } from './openaiProvider';
import type { AiProvider } from './provider';

export type { AiContext, AiProvider, ChatTurn } from './provider';
export { AiUnavailableError, buildSystemPrompt } from './provider';

/**
 * Select the active AI provider (E2). Driven entirely by env keys — NO code change
 * to go live:
 *   - GEMINI_API_KEY set        → Gemini 2.5 Flash (E2-S6)
 *   - + OPENAI_API_KEY set       → Gemini primary, GPT-4o-mini fallback (E2-S7, AC #7)
 *   - only OPENAI_API_KEY        → GPT-4o-mini
 *   - neither                    → deterministic mock (app runs with zero config)
 */
export function getAiProvider(env: Env): AiProvider {
  const providers: AiProvider[] = [];
  if (env.GEMINI_API_KEY) {
    providers.push(createGeminiProvider(env.GEMINI_API_KEY, env.GEMINI_MODEL));
  }
  if (env.OPENAI_API_KEY) {
    providers.push(createOpenAiProvider(env.OPENAI_API_KEY, env.OPENAI_MODEL));
  }
  if (providers.length === 0) return mockAiProvider;
  if (providers.length === 1) return providers[0]!;
  return createFallbackProvider(providers);
}
