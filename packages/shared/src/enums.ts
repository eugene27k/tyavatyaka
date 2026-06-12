/**
 * Canonical enums shared by backend (validators) and mobile (UI options).
 * This is the single source of truth — apps re-export these so a value can never
 * drift between client and server (which would cause 400s or missing UI chips).
 * UA display labels stay in the mobile app; only the stable VALUES live here.
 */

/** Mother age-group buckets (E1-S5). */
export const AGE_GROUPS = ['18-24', '25-29', '30-34', '35-39', '40+'] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];

/** Child gender (E1-S6). */
export const GENDERS = ['girl', 'boy', 'unspecified'] as const;
export type Gender = (typeof GENDERS)[number];

/** Initial-concern tags (E1-S7). */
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

/** NYLS temperament tags (E1-S9 / E9). */
export const TEMPERAMENT_TAGS = [
  'high-energy',
  'sensitive',
  'slow-to-warm',
  'regular-routine',
  'intense-reactions',
  'easy-adaptation',
] as const;
export type TemperamentTag = (typeof TEMPERAMENT_TAGS)[number];
