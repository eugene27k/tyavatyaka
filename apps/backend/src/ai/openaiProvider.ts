import { postJson } from './http';
import { AiUnavailableError, buildSystemPrompt, type AiProvider } from './provider';

const ENDPOINT = 'https://api.openai.com/v1/chat/completions';

interface OpenAiResponse {
  choices?: { message?: { content?: string } }[];
}

/**
 * GPT-4o-mini adapter (E2-S7, fallback). OpenAI chat-completions REST. System
 * prompt → a `system` message; history roles map 1:1 (user/assistant). The key
 * goes in the Authorization header, never into any thrown message/log.
 */
export function createOpenAiProvider(apiKey: string, model: string): AiProvider {
  return {
    name: 'openai',
    async generateReply(history, ctx) {
      const body = {
        model,
        messages: [
          { role: 'system', content: buildSystemPrompt(ctx) },
          // Explicit allowlist: never forward an unexpected DB role to the API.
          ...history.map((t) => ({
            role: t.role === 'assistant' ? 'assistant' : 'user',
            content: t.content,
          })),
        ],
        temperature: 0.7,
        max_completion_tokens: 1024,
      };
      const json = (await postJson(ENDPOINT, body, {
        Authorization: `Bearer ${apiKey}`,
      })) as OpenAiResponse;
      const text = json.choices?.[0]?.message?.content?.trim();
      if (!text) throw new AiUnavailableError('openai returned no text');
      return text;
    },
  };
}
