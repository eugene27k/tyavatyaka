import type { Concern } from '@/lib/childrenApi';

/**
 * welcome_message_static_uk (E1-S10, S1 stub). The non-personalized first-session
 * welcome + 3 hard-wired quick-reply chips (NOT LLM-generated — welcome replies
 * stay static for safety, Architecture §5.5). The dynamic, profile-aware version
 * is the S3 upgrade (LLM-blocked here) behind `welcome_dynamic_enabled`.
 */
export const WELCOME_MESSAGE_STATIC =
  'Привіт! Я — Тяватяка. Я тут 24/7, щоб бути поруч у моменти, коли тривожно або просто хочеться, щоб тебе хтось вислухав. Розкажи, що тебе зараз найбільше турбує?';

/** Offline fallback (AC edge). The stub is local, so this is mostly future-proofing for S3. */
export const WELCOME_MESSAGE_OFFLINE =
  'Привіт. Я — Тяватяка. Коли зʼявиться інтернет, я тебе вислухаю.';

export interface WelcomeQuickReply {
  label: string;
  concern: Concern;
}

export const WELCOME_QUICK_REPLIES: readonly WelcomeQuickReply[] = [
  { label: 'Розкажу про сон', concern: 'sleep' },
  { label: 'Як я почуваюсь', concern: 'emotions' },
  { label: 'Просто розглядаю', concern: 'just_talk' },
];
