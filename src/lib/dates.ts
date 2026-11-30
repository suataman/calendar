import { TZDate, tz } from "@date-fns/tz";
import { differenceInCalendarDays, format } from "date-fns";

export const APP_TZ = "Europe/Istanbul";

const inApp = tz(APP_TZ);

const DATE_INPUT = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATETIME_INPUT = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

function buildIstanbulDate(y: number, m: number, d: number, h = 0, min = 0): Date | null {
  const date = new TZDate(y, m - 1, d, h, min, APP_TZ);
  // Reject overflowed values such as 2026-02-30 or 25:00.
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d ||
    date.getHours() !== h ||
    date.getMinutes() !== min
  ) {
    return null;
  }
  return new Date(date.getTime());
}

/** `yyyy-MM-dd` (from `<input type="date">`) → Istanbul midnight as a UTC instant. */
export function parseDateInput(value: string): Date | null {
  const match = DATE_INPUT.exec(value.trim());
  if (!match) return null;
  return buildIstanbulDate(Number(match[1]), Number(match[2]), Number(match[3]));
}

/** `yyyy-MM-ddTHH:mm` (from `<input type="datetime-local">`) read as Istanbul time. */
export function parseDateTimeInput(value: string): Date | null {
  const match = DATETIME_INPUT.exec(value.trim());
  if (!match) return null;
  const [, y, m, d, h, min] = match.map(Number);
  return buildIstanbulDate(y, m, d, h, min);
}

export function formatDate(date: Date): string {
  return format(date, "dd.MM.yyyy", { in: inApp });
}

export function formatDateTime(date: Date): string {
  return format(date, "dd.MM.yyyy HH:mm", { in: inApp });
}

/** Istanbul calendar day as `yyyy-MM-dd`; used as a grouping key. */
export function toDayKey(date: Date): string {
  return format(date, "yyyy-MM-dd", { in: inApp });
}

export const toDateInputValue = toDayKey;

export function toDateTimeInputValue(date: Date): string {
  return format(date, "yyyy-MM-dd'T'HH:mm", { in: inApp });
}

/** Number of Istanbul calendar days from `earlier` to `later`. */
export function istanbulDayDiff(later: Date, earlier: Date): number {
  return differenceInCalendarDays(later, earlier, { in: inApp });
}
