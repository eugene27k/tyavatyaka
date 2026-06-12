/**
 * Child-profile validation + age math (E1-S6). Pure + DB-free so it unit-tests
 * without a database and the same rules run client-side conceptually.
 *
 * `date_of_birth` is a calendar date string `YYYY-MM-DD`. `age_months` is derived
 * on read, never stored. The product targets 6–24 months; the *supported* band is
 * 4–28 months — a DOB outside that band is accepted only after the user confirms
 * the "are you sure" modal (AC #2), and the profile is flagged `out_of_target_age`.
 */

export const GENDERS = ['girl', 'boy', 'unspecified'] as const;
export type Gender = (typeof GENDERS)[number];

export const CHILD_NAME_MIN = 1;
export const CHILD_NAME_MAX = 30;
export const MAX_AGE_YEARS = 5; // DOB may not be earlier than 5 years ago (AC #1)

export const TARGET_MIN_MONTHS = 6;
export const TARGET_MAX_MONTHS = 24;
export const SUPPORTED_MIN_MONTHS = 4;
export const SUPPORTED_MAX_MONTHS = 28;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface ChildInput {
  name: string;
  dateOfBirth: string;
  gender: Gender;
  isFirstChild: boolean;
}

export type ChildValidation =
  | { ok: true; value: ChildInput }
  | { ok: false; error: string; code: string };

function codePointLength(s: string): number {
  return [...s].length;
}

function isGender(v: string): v is Gender {
  return (GENDERS as readonly string[]).includes(v);
}

/** Parse a strict `YYYY-MM-DD`, rejecting impossible dates (e.g. 2025-02-30). */
function parseCalendarDate(s: string): Date | null {
  if (!DATE_RE.test(s)) return null;
  const [y, m, d] = s.split('-').map(Number) as [number, number, number];
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return null; // rolled over → invalid calendar date
  }
  return dt;
}

/** Whole months between a DOB and `now` (UTC, calendar-based). Never negative. */
export function ageMonths(dateOfBirth: string, now: Date): number {
  const dob = parseCalendarDate(dateOfBirth);
  if (!dob) return 0;
  let months =
    (now.getUTCFullYear() - dob.getUTCFullYear()) * 12 + (now.getUTCMonth() - dob.getUTCMonth());
  if (now.getUTCDate() < dob.getUTCDate()) months -= 1; // not a full month yet
  return Math.max(0, months);
}

/** A profile is out of the supported band when the child is younger/older than 4–28 months. */
export function isOutOfTargetAge(months: number): boolean {
  return months < SUPPORTED_MIN_MONTHS || months > SUPPORTED_MAX_MONTHS;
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
