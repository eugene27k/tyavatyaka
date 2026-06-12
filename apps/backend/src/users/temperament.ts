/**
 * Temperament-tag validation (E1-S9 / E9). Pure + DB-free. Tags are NYLS-derived
 * enum values produced by the quiz scoring algorithm (client-side), stored on
 * `children.temperament_tags`. A completed quiz yields 3–5 dominant tags; a quiz
 * with many "Не знаю" answers yields fewer (down to 0), so the accepted length is
 * 0–6 (the full tag set) rather than the concerns' strict 1–N.
 */

export const TEMPERAMENT_TAGS = [
  'high-energy',
  'sensitive',
  'slow-to-warm',
  'regular-routine',
  'intense-reactions',
  'easy-adaptation',
] as const;
export type TemperamentTag = (typeof TEMPERAMENT_TAGS)[number];

export const TEMPERAMENT_MAX = TEMPERAMENT_TAGS.length; // 6

export type TemperamentValidation =
  | { ok: true; value: TemperamentTag[] }
  | { ok: false; error: string; code: string };

function isTag(v: unknown): v is TemperamentTag {
  return typeof v === 'string' && (TEMPERAMENT_TAGS as readonly string[]).includes(v);
}

export function validateTemperamentTags(body: unknown): TemperamentValidation {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, error: 'Request body must be an object', code: 'VALIDATION_ERROR' };
  }
  const raw = (body as Record<string, unknown>).temperament_tags;
  if (!Array.isArray(raw)) {
    return { ok: false, error: 'temperament_tags must be an array', code: 'VALIDATION_ERROR' };
  }
  if (!raw.every(isTag)) {
    return {
      ok: false,
      error: 'temperament_tags contains an unknown tag',
      code: 'VALIDATION_ERROR',
    };
  }
  const unique = [...new Set(raw)];
  if (unique.length > TEMPERAMENT_MAX) {
    return {
      ok: false,
      error: `temperament_tags must have at most ${TEMPERAMENT_MAX} items`,
      code: 'VALIDATION_ERROR',
    };
  }
  return { ok: true, value: unique };
}
