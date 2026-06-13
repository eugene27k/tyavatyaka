import { postJson } from './http';
import { AiUnavailableError, buildSystemPrompt, type AiProvider } from './provider';

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
}

/**
 * Gemini 2.5 Flash adapter (E2-S6). REST (no SDK). System prompt → systemInstruction;
 * history → contents with Gemini's 'user'/'model' roles. The key goes in the
 * `x-goog-api-key` header (current canonical auth) — NOT the URL — so it can't
 * land in access logs / URL-aware middleware.
 */
export function createGeminiProvider(apiKey: string, model: string): AiProvider {
  return {
    name: 'gemini',
    async generateReply(history, ctx) {
      const url = `${BASE}/${encodeURIComponent(model)}:generateContent`;
      const body = {
        systemInstruction: { parts: [{ text: buildSystemPrompt(ctx) }] },
        contents: history.map((t) => ({
          role: t.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: t.content }],
        })),
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
      };
      const json = (await postJson(url, body, { 'x-goog-api-key': apiKey })) as GeminiResponse;
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (!text) throw new AiUnavailableError('gemini returned no text');
      return text;
    },
  };
}
