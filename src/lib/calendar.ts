import { parseDateInput, toDayKey } from "./dates";

export type YearMonth = { year: number; month: number }; // month: 1–12

export type CalendarDay = { dayKey: string; day: number; inMonth: boolean; isToday: boolean };

const MONTH_NAMES = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
];

export const WEEKDAY_NAMES = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

const DAY_MS = 24 * 60 * 60 * 1000;

// Grid arithmetic works on calendar days only, so plain UTC dates are safe here;
// the Istanbul timezone matters only for "today" and for mapping items to days.
function utcDay(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month - 1, day));
}

function mondayIndex(date: Date): number {
  return (date.getUTCDay() + 6) % 7;
}

function gridBounds({ year, month }: YearMonth): { first: Date; last: Date } {
  const monthStart = utcDay(year, month, 1);
  const monthEnd = utcDay(year, month + 1, 0);
  return {
    first: new Date(monthStart.getTime() - mondayIndex(monthStart) * DAY_MS),
    last: new Date(monthEnd.getTime() + (6 - mondayIndex(monthEnd)) * DAY_MS),
  };
}

/** Monday-first weeks covering the month, without padding to a fixed six rows. */
export function buildMonthGrid(ym: YearMonth, now: Date): CalendarDay[][] {
  const { first, last } = gridBounds(ym);
  const todayKey = toDayKey(now);
  const weeks: CalendarDay[][] = [];
  for (let t = first.getTime(); t <= last.getTime(); t += DAY_MS) {
    const date = new Date(t);
    const dayKey = date.toISOString().slice(0, 10);
    if (mondayIndex(date) === 0) weeks.push([]);
    weeks.at(-1)!.push({
      dayKey,
      day: date.getUTCDate(),
      inMonth: date.getUTCMonth() === ym.month - 1,
      isToday: dayKey === todayKey,
    });
  }
  return weeks;
}

/** UTC instants covering the visible grid: [start, end). */
export function monthRange(ym: YearMonth): { start: Date; end: Date } {
  const { first, last } = gridBounds(ym);
  const dayAfterLast = new Date(last.getTime() + DAY_MS).toISOString().slice(0, 10);
  return {
    start: parseDateInput(first.toISOString().slice(0, 10))!,
    end: parseDateInput(dayAfterLast)!,
  };
}

const MONTH_PARAM = /^(\d{4})-(\d{2})$/;

/** Reads `?ay=yyyy-MM`; falls back to the current Istanbul month. */
export function parseMonthParam(value: string | undefined, now: Date): YearMonth {
  const match = value ? MONTH_PARAM.exec(value) : null;
  if (match) {
    const month = Number(match[2]);
    const year = Number(match[1]);
    if (year >= 2000 && year <= 2100 && month >= 1 && month <= 12) return { year, month };
  }
  const [year, month] = toDayKey(now).split("-").map(Number);
  return { year, month };
}

export function shiftMonth({ year, month }: YearMonth, delta: number): YearMonth {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function toMonthParam({ year, month }: YearMonth): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function monthLabel({ year, month }: YearMonth): string {
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

export function groupByDay<T extends { date: Date }>(items: T[]): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = toDayKey(item.date);
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }
  return groups;
}
