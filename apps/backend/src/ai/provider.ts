/**
 * AI provider seam (E2). The chat route depends on this interface, NOT on any
 * concrete LLM — so a real Gemini 2.5 Flash / GPT-4o-mini adapter (E2-S6/S7)
 * drops in here once API keys exist, with zero route changes. Until then a
 * deterministic mock keeps the whole app runnable end-to-end.
 */

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

/** Personalization context assembled from the mother + child profile (E3 will enrich this). */
export interface AiContext {
  childName?: string;
  ageMonths?: number;
  concerns?: string[];
  temperamentTags?: string[];
}

export interface AiProvider {
  readonly name: string;
  /** Produce the assistant's next reply given the conversation so far + context. */
  generateReply(history: ChatTurn[], ctx: AiContext): Promise<string>;
}

/**
 * Thrown when a real provider can't produce a reply (network/quota/5xx). The
 * fallback chain catches it to try the next provider; the route maps an
 * all-providers-failed case to a 503 (E2-S3 AC #7). Never carries the API key.
 */
export class AiUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AiUnavailableError';
  }
}

/**
 * System prompt (E2-S5, scaffold) — tone of voice + safety frame the real LLM
 * will run with. Hardcoded UA (DEC-PRD-019). The mock provider doesn't use it,
 * but it's the contract the Gemini/GPT adapter will send as the system message.
 */
export function buildSystemPrompt(ctx: AiContext): string {
  const lines = [
    'Ти — Тяватяка, тепла й уважна AI-помічниця для українських мам із дітьми 6–24 місяців.',
    'Говори українською, просто й по-людськи. Підтримуй, не повчай. Короткі абзаци.',
    'Ти НЕ лікар і НЕ психотерапевт: не став діагнозів і не призначай лікування.',
    'Якщо є ознаки небезпеки (думки про самоушкодження, загроза дитині, гострий стан) —',
    'м’яко скеруй до фахівця або екстреної допомоги (116-123).',
  ];
  if (ctx.childName) lines.push(`Дитину звати ${ctx.childName}.`);
  if (typeof ctx.ageMonths === 'number') lines.push(`Вік дитини: ${ctx.ageMonths} міс.`);
  if (ctx.concerns?.length) lines.push(`Теми, що турбують маму: ${ctx.concerns.join(', ')}.`);
  if (ctx.temperamentTags?.length)
    lines.push(`Темперамент дитини: ${ctx.temperamentTags.join(', ')}.`);
  return lines.join('\n');
}
