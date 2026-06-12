import { apiPatchAuthed } from './api';

/** Age-group options (E1-S5 AC #1) — mirror the backend enum. */
export const AGE_GROUPS = ['18-24', '25-29', '30-34', '35-39', '40+'] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];

export const DISPLAY_NAME_MIN = 2;
export const DISPLAY_NAME_MAX = 30;

/** Count Unicode code points so emoji names are bounded by grapheme, not bytes. */
export function displayNameLength(name: string): number {
  return [...name.trim()].length;
}

export function isValidDisplayName(name: string): boolean {
  const len = displayNameLength(name);
  return len >= DISPLAY_NAME_MIN && len <= DISPLAY_NAME_MAX;
}

export interface MotherProfileInput {
  displayName: string;
  /** undefined = leave unchanged; null or '' = clear; string = set. */
  city?: string | null | undefined;
  ageGroup?: AgeGroup | undefined;
}

/**
 * Update the mother profile (E1-S5 AC #3). `display_name` is required; age is
 * omitted when unset. `city` distinguishes three intents: undefined leaves it
 * unchanged, null/empty clears it (sent as null), a value sets it — so a future
 * edit screen can actually clear a saved city.
 */
export async function updateMotherProfile(input: MotherProfileInput): Promise<void> {
  const body: Record<string, string | null> = { display_name: input.displayName.trim() };
  if (input.city !== undefined) {
    const city = input.city?.trim() ?? '';
    body.city = city.length > 0 ? city : null;
  }
  if (input.ageGroup) body.age_group = input.ageGroup;
  await apiPatchAuthed('/api/v1/users/me', body);
}
