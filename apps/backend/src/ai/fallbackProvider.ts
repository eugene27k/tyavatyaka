import { AiUnavailableError, type AiProvider } from './provider';

/**
 * Try providers in order, returning the first success (E2-S3 AC #7: Gemini primary,
 * GPT-4o-mini fallback). If every provider fails, throws `AiUnavailableError` so
 * the route can answer 503. A non-AiUnavailableError (a real bug) is NOT swallowed.
 */
export function createFallbackProvider(providers: AiProvider[]): AiProvider {
  return {
    name: `fallback(${providers.map((p) => p.name).join('>')})`,
    async generateReply(history, ctx) {
      let lastError = '';
      for (const p of providers) {
        try {
          return await p.generateReply(history, ctx);
        } catch (err) {
          if (!(err instanceof AiUnavailableError)) throw err;
          lastError = err.message;
        }
      }
      throw new AiUnavailableError(`all providers unavailable (${lastError})`);
    },
  };
}
