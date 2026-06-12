import { apiPatchAuthed } from './api';

/** NYLS-derived temperament tags (E1-S9 / E9). Mirror the backend enum. */
export const TEMPERAMENT_TAGS = [
  'high-energy',
  'sensitive',
  'slow-to-warm',
  'regular-routine',
  'intense-reactions',
  'easy-adaptation',
] as const;
export type TemperamentTag = (typeof TEMPERAMENT_TAGS)[number];

export const MAX_RESULT_TAGS = 5;
export const SKIP_THRESHOLD = 3; // ≥3 "Не знаю" → at most 2 tags (incomplete quiz)
export const INCOMPLETE_MAX_TAGS = 2;

/**
 * Score quiz answers → 3–5 dominant tags (E9-S1 #3). Each answer is the list of
 * tags its chosen option contributes; a skip («Не знаю») is an empty list. Tags
 * are ranked by frequency (ties broken by canonical order). If the mom skipped
 * ≥3 questions the result is capped at 2 tags so the AI knows the quiz is
 * incomplete (E9-S2 edge case).
 */
export function scoreTemperament(answers: TemperamentTag[][]): TemperamentTag[] {
  const skips = answers.filter((a) => a.length === 0).length;
  const counts = new Map<TemperamentTag, number>();
  for (const list of answers) {
    for (const tag of list) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  const ranked = [...TEMPERAMENT_TAGS]
    .filter((t) => (counts.get(t) ?? 0) > 0)
    .sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0));
  const cap = skips >= SKIP_THRESHOLD ? INCOMPLETE_MAX_TAGS : MAX_RESULT_TAGS;
  return ranked.slice(0, cap);
}

/** Persist the quiz result on the child (E1-S9 / E9-S3 #2). Requires a token. */
export async function updateTemperament(childId: string, tags: TemperamentTag[]): Promise<void> {
  await apiPatchAuthed(`/api/v1/children/${childId}`, { temperament_tags: tags });
}
