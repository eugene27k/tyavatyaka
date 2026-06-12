/**
 * Child-profile validation (E1-S6). Enums + age math come from @tyavatyaka/shared
 * (the single source of truth shared with mobile, so the client "are you sure"
 * modal and the stored `out_of_target_age` flag can never diverge); this file
 * owns request-body validation. Pure + DB-free so it unit-tests without a database.
 */
import {
  GENDERS,
  MAX_AGE_YEARS,
  SUPPORTED_MAX_MONTHS,
  SUPPORTED_MIN_MONTHS,
  TARGET_MAX_MONTHS,
  TARGET_MIN_MONTHS,
  ageMonths,
  codePointLength,
  isOutOfTargetAge,
  parseCalendarDate,
  type Gender,
} from '@tyavatyaka/shared';

// Re-exported so existing imports (`../users/child`) and tests keep working.
export {
  GENDERS,
  MAX_AGE_YEARS,
  SUPPORTED_MAX_MONTHS,
  SUPPORTED_MIN_MONTHS,
  TARGET_MAX_MONTHS,
  TARGET_MIN_MONTHS,
  ageMonths,
  isOutOfTargetAge,
};
export type { Gender };

export const CHILD_NAME_MIN = 1;
export const CHILD_NAME_MAX = 30;

export interface ChildInput {
  name: string;
  dateOfBirth: string;
  gender: Gender;
  isFirstChild: boolean;
}

export type ChildValidation =
  | { ok: true; value: ChildInput }
  | { ok: false; error: string; code: string };

function isGender(v: string): v is Gender {
  return (GENDERS as readonly string[]).includes(v);
}

export function validateChildInput(body: unknown, now: Date): ChildValidation {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, error: 'Request body must be an object', code: 'VALIDATION_ERROR' };
  }
  const b = body as Record<string, unknown>;

  if (typeof b.name !== 'string') {
    return { ok: false, error: 'name is required', code: 'VALIDATION_ERROR' };
  }
  const name = b.name.trim();
  const nameLen = codePointLength(name);
  if (nameLen < CHILD_NAME_MIN || nameLen > CHILD_NAME_MAX) {
    return {
      ok: false,
      error: `name must be ${CHILD_NAME_MIN}-${CHILD_NAME_MAX} characters`,
      code: 'VALIDATION_ERROR',
    };
  }

  if (typeof b.date_of_birth !== 'string') {
    return { ok: false, error: 'date_of_birth is required', code: 'VALIDATION_ERROR' };
  }
  const dob = parseCalendarDate(b.date_of_birth);
  if (!dob) {
    return { ok: false, error: 'date_of_birth is not a valid date', code: 'VALIDATION_ERROR' };
  }
  if (dob.getTime() > now.getTime()) {
    return { ok: false, error: 'Дата не може бути в майбутньому', code: 'DOB_IN_FUTURE' };
  }
  const earliest = new Date(
    Date.UTC(now.getUTCFullYear() - MAX_AGE_YEARS, now.getUTCMonth(), now.getUTCDate()),
  );
  if (dob.getTime() < earliest.getTime()) {
    return { ok: false, error: 'date_of_birth is too far in the past', code: 'DOB_TOO_OLD' };
  }

  if (typeof b.gender !== 'string' || !isGender(b.gender)) {
    return { ok: false, error: 'gender is not a valid option', code: 'VALIDATION_ERROR' };
  }

  if (typeof b.is_first_child !== 'boolean') {
    return { ok: false, error: 'is_first_child must be a boolean', code: 'VALIDATION_ERROR' };
  }

  return {
    ok: true,
    value: {
      name,
      dateOfBirth: b.date_of_birth,
      gender: b.gender,
      isFirstChild: b.is_first_child,
    },
  };
}
