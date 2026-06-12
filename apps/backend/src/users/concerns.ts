/**
 * Initial-concerns validation (E1-S7). Pure + DB-free. Concerns are standardized
 * enum tags (not free text); a child carries 1–9 unique tags that seed the AI's
 * focus + Family Memory base context (E3). `war_safety` later auto-arms Air-Alarm
 * mode (E7); `emotions` later triggers a Day-3 EPDS nudge (E6).
 */

export const CONCERNS = [
  'sleep',
  'emotions',
  'behavior',
  'feeding',
  'development',
  'partner',
  'family',
  'war_safety',
  'just_talk',
] as const;
export type Concern = (typeof CONCERNS)[number];

export const CONCERNS_MIN = 1;
export const CONCERNS_MAX = CONCERNS.length; // 9

export type ConcernsValidation =
  | { ok: true; value: Concern[] }
  | { ok: false; error: string; code: string };

function isConcern(v: unknown): v is Concern {
  return typeof v === 'string' && (CONCERNS as readonly string[]).includes(v);
}

export function validateConcerns(body: unknown): ConcernsValidation {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, error: 'Request body must be an object', code: 'VALIDATION_ERROR' };
  }
  const raw = (body as Record<string, unknown>).initial_concerns;
  if (!Array.isArray(raw)) {
    return { ok: false, error: 'initial_concerns must be an array', code: 'VALIDATION_ERROR' };
  }
  if (!raw.every(isConcern)) {
    return {
      ok: false,
      error: 'initial_concerns contains an unknown tag',
      code: 'VALIDATION_ERROR',
    };
  }
  // De-duplicate while preserving order.
  const unique = [...new Set(raw)];
  if (unique.length < CONCERNS_MIN || unique.length > CONCERNS_MAX) {
    return {
      ok: false,
      error: `initial_concerns must have ${CONCERNS_MIN}-${CONCERNS_MAX} items`,
      code: 'VALIDATION_ERROR',
    };
  }
  return { ok: true, value: unique };
}
