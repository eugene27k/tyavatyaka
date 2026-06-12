import { apiPatchAuthed, apiPostAuthed } from './api';

/** Gender options (E1-S6 AC #1). Value mirrors the backend enum; label is UA copy. */
export const GENDER_OPTIONS = [
  { value: 'girl', label: 'Дівчинка' },
  { value: 'boy', label: 'Хлопчик' },
  { value: 'unspecified', label: 'Поки не скажу' },
] as const;

export type Gender = (typeof GENDER_OPTIONS)[number]['value'];

export const CHILD_NAME_MIN = 1;
export const CHILD_NAME_MAX = 30;
export const MAX_AGE_YEARS = 5;

// Supported band (AC #2): outside 4–28 months → "are you sure" modal.
export const SUPPORTED_MIN_MONTHS = 4;
export const SUPPORTED_MAX_MONTHS = 28;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidChildName(name: string): boolean {
  const len = [...name.trim()].length;
  return len >= CHILD_NAME_MIN && len <= CHILD_NAME_MAX;
}

/** Build a strict `YYYY-MM-DD` from parts; returns null for an impossible date. */
export function buildDateOfBirth(year: string, month: string, day: string): string | null {
  const y = Number(year);
  const m = Number(month);
  const d = Number(day);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
  if (year.length !== 4) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  const mm = String(m).padStart(2, '0');
  const dd = String(d).padStart(2, '0');
  return `${y}-${mm}-${dd}`;
}

/** Whole months between a DOB string and `now` (calendar-based). */
export function ageMonths(dateOfBirth: string, now: Date): number {
  if (!DATE_RE.test(dateOfBirth)) return 0;
  const [y, m, d] = dateOfBirth.split('-').map(Number) as [number, number, number];
  let months = (now.getUTCFullYear() - y) * 12 + (now.getUTCMonth() - (m - 1));
  if (now.getUTCDate() < d) months -= 1;
  return Math.max(0, months);
}

export function isOutOfTargetAge(months: number): boolean {
  return months < SUPPORTED_MIN_MONTHS || months > SUPPORTED_MAX_MONTHS;
}

/** True if the DOB is in the future relative to `now` (AC edge case). */
export function isFutureDate(dateOfBirth: string, now: Date): boolean {
  if (!DATE_RE.test(dateOfBirth)) return false;
  const [y, m, d] = dateOfBirth.split('-').map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d) > now.getTime();
}

export interface ChildInput {
  name: string;
  dateOfBirth: string;
  gender: Gender;
  isFirstChild: boolean;
}

export interface CreatedChild {
  id: string;
  age_months: number;
  out_of_target_age: boolean;
}

/** Create the child profile (E1-S6 AC #3). Requires a valid access token. */
export async function createChild(input: ChildInput): Promise<CreatedChild> {
  return apiPostAuthed<CreatedChild>('/api/v1/children', {
    name: input.name.trim(),
    date_of_birth: input.dateOfBirth,
    gender: input.gender,
    is_first_child: input.isFirstChild,
  });
}

/** Initial-concern options (E1-S7 AC #2). Value mirrors the backend enum; label is UA copy. */
export const CONCERN_OPTIONS = [
  { value: 'sleep', label: 'Сон малюка' },
  { value: 'emotions', label: 'Мої емоції / вигорання' },
  { value: 'behavior', label: 'Поведінка та істерики' },
  { value: 'feeding', label: 'Прикорм / харчування' },
  { value: 'development', label: 'Розвиток та мова' },
  { value: 'partner', label: 'Стосунки з партнером' },
  { value: 'family', label: 'Конфлікти з родиною' },
  { value: 'war_safety', label: 'Війна та безпека' },
  { value: 'just_talk', label: 'Просто хочу поговорити' },
] as const;

export type Concern = (typeof CONCERN_OPTIONS)[number]['value'];

export const CONCERNS_MIN = 1;
export const CONCERNS_MAX = CONCERN_OPTIONS.length; // 9

/** Set the child's initial concerns (E1-S7 AC #5). Requires a valid access token. */
export async function updateConcerns(childId: string, concerns: Concern[]): Promise<void> {
  await apiPatchAuthed(`/api/v1/children/${childId}`, { initial_concerns: concerns });
}
