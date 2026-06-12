/**
 * Child age math shared by backend (stores `out_of_target_age`) and mobile
 * (decides the "are you sure" modal). Keeping ONE implementation guarantees the
 * client modal and the server flag always agree (E1-S6).
 */

/** Product target band (marketing copy). */
export const TARGET_MIN_MONTHS = 6;
export const TARGET_MAX_MONTHS = 24;
/** Supported band: outside this, the user must confirm (AC #2). */
export const SUPPORTED_MIN_MONTHS = 4;
export const SUPPORTED_MAX_MONTHS = 28;
/** DOB may not be earlier than this many years ago (AC #1). */
export const MAX_AGE_YEARS = 5;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Parse a strict `YYYY-MM-DD`, rejecting impossible dates (e.g. 2025-02-30). */
export function parseCalendarDate(s: string): Date | null {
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
