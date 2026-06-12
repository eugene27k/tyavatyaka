import type { AiContext, AiProvider, ChatTurn } from './provider';

/**
 * Deterministic mock AI (E2 dev provider). Keeps the chat fully runnable without
 * LLM keys: warm, concern-aware UA replies that reflect the mom's message and ask
 * one gentle follow-up — never medical advice. Replaced by the real Gemini/GPT
 * adapter (E2-S6/S7) behind the same `AiProvider` interface.
 */

interface Template {
  match: RegExp;
  reply: (name: string) => string;
}

const NAME_FALLBACK = 'твій малюк';

const TEMPLATES: Template[] = [
  {
    match: /сон|спат|спит|спл|засин|прокид|ніч|ноч/i,
    reply: (n) =>
      `Сон — це справді виснажливо, і ти не одна в цьому. Розкажи, як зараз виглядають ночі у ${n}? ` +
      `Тоді подумаємо разом, з чого почати.`,
  },
  {
    match: /емоц|вигор|втом|сил(а|и)|складно|тривож|сум|плач(у|емо)?\b/i,
    reply: () =>
      `Дякую, що довірилась. Те, що ти відчуваєш, — нормально, і про це важливо говорити. ` +
      `Що саме сьогодні забирає найбільше сил?`,
  },
  {
    match: /їж|прикорм|годув|апетит|харч/i,
    reply: (n) =>
      `Харчування у цьому віці часто непередбачуване — і це ок. Що саме турбує тебе у тому, як їсть ${n}?`,
  },
  {
    match: /істери|поведін|кусає|б’є|вперт|злит/i,
    reply: (n) =>
      `Сильні емоції у ${n} — це не «погана поведінка», а спосіб сказати щось важливе. ` +
      `Опиши момент, коли це стається найчастіше?`,
  },
  {
    match: /війн|тривог|сирен|укритт|вибух|безпек/i,
    reply: () =>
      `Дбати про дитину під час війни — неймовірно важко. Ти робиш величезну роботу. ` +
      `Хочеш, поговоримо про те, як легше переживати тривоги разом із малюком?`,
  },
];

const DEFAULT_REPLY = (n: string): string =>
  `Я тебе чую. Розкажи трохи більше — що зараз найважливіше для тебе і ${n}? ` +
  `Я поруч, щоб вислухати й допомогти розкласти все по поличках.`;

function lastUserMessage(history: ChatTurn[]): string {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const turn = history[i];
    if (turn && turn.role === 'user') return turn.content;
  }
  return '';
}

export const mockAiProvider: AiProvider = {
  name: 'mock',
  generateReply(history: ChatTurn[], ctx: AiContext): Promise<string> {
    const name = ctx.childName?.trim() || NAME_FALLBACK;
    const text = lastUserMessage(history);
    const template = TEMPLATES.find((t) => t.match.test(text));
    return Promise.resolve(template ? template.reply(name) : DEFAULT_REPLY(name));
  },
};
