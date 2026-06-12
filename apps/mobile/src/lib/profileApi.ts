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
  city?: string | undefined;
  ageGroup?: AgeGroup | undefined;
}

/**
 * Update the mother profile (E1-S5 AC #3). Only `display_name` is required by the
 * screen; city/age are optional and omitted from the payload when empty.
 */
export async function updateMotherProfile(input: MotherProfileInput): Promise<void> {
  const body: Record<string, string> = { display_name: input.displayName.trim() };
  const city = input.city?.trim();
  if (city) body.city = city;
  if (input.ageGroup) body.age_group = input.ageGroup;
  await apiPatchAuthed('/api/v1/users/me', body);
}
