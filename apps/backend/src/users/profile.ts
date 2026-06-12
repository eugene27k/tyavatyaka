/**
 * Mother-profile validation (E1-S5). Pure + DB-free so it unit-tests without a
 * database. The PATCH /me route is partial: any subset of the three fields may
 * be sent, but at least one must be present and every present field must be
 * valid. `display_name` length is counted in Unicode code points so an emoji
 * name (AC edge case) is bounded to 30 "characters", not 30 bytes.
 */

export const AGE_GROUPS = ['18-24', '25-29', '30-34', '35-39', '40+'] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];

export const DISPLAY_NAME_MIN = 2;
export const DISPLAY_NAME_MAX = 30;
export const CITY_MAX = 100;

export interface ProfileUpdate {
  displayName?: string;
  city?: string | null;
  ageGroup?: AgeGroup;
}

export type ProfileValidation = { ok: true; value: ProfileUpdate } | { ok: false; error: string };

/** Count Unicode code points (so a 2-code-point emoji counts as ~1 grapheme, not its byte length). */
function codePointLength(s: string): number {
  return [...s].length;
}

function isAgeGroup(v: string): v is AgeGroup {
  return (AGE_GROUPS as readonly string[]).includes(v);
}

export function validateProfileUpdate(body: unknown): ProfileValidation {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, error: 'Request body must be an object' };
  }
  const b = body as Record<string, unknown>;
  const update: ProfileUpdate = {};

  if ('display_name' in b && b.display_name !== undefined) {
    if (typeof b.display_name !== 'string') {
      return { ok: false, error: 'display_name must be a string' };
    }
    const name = b.display_name.trim();
    const len = codePointLength(name);
    if (len < DISPLAY_NAME_MIN || len > DISPLAY_NAME_MAX) {
      return {
        ok: false,
        error: `display_name must be ${DISPLAY_NAME_MIN}-${DISPLAY_NAME_MAX} characters`,
      };
    }
    update.displayName = name;
  }

  if ('city' in b && b.city !== undefined) {
    if (b.city === null) {
      // Explicit null clears the city (same intent as an empty string).
      update.city = null;
    } else if (typeof b.city !== 'string') {
      return { ok: false, error: 'city must be a string' };
    } else {
      const city = b.city.trim();
      if (codePointLength(city) > CITY_MAX) {
        return { ok: false, error: `city must be at most ${CITY_MAX} characters` };
      }
      // Empty string also clears the city (AC #5 skip leaves it unset).
      update.city = city.length > 0 ? city : null;
    }
  }

  if ('age_group' in b && b.age_group !== undefined && b.age_group !== null) {
    if (typeof b.age_group !== 'string' || !isAgeGroup(b.age_group)) {
      return { ok: false, error: 'age_group is not a valid option' };
    }
    update.ageGroup = b.age_group;
  }

  if (Object.keys(update).length === 0) {
    return { ok: false, error: 'No profile fields to update' };
  }

  return { ok: true, value: update };
}
