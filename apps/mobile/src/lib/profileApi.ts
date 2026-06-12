import { AGE_GROUPS, codePointLength, type AgeGroup } from '@tyavatyaka/shared';

import { apiPatchAuthed } from './api';

/** Age-group options (E1-S5 AC #1) — single source of truth in @tyavatyaka/shared. */
export { AGE_GROUPS };
export type { AgeGroup };

export const DISPLAY_NAME_MIN = 2;
export const DISPLAY_NAME_MAX = 30;

/** Count Unicode code points so emoji names are bounded by grapheme, not bytes. */
export function displayNameLength(name: string): number {
  return codePointLength(name.trim());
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
