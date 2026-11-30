import type { ApplicationStatus, Channel, EventStatus } from "@prisma/client";
import { tz } from "@date-fns/tz";
import { addDays } from "date-fns";
import { APP_TZ, istanbulDayDiff } from "./dates";

// Pure business rules for the dashboard and calendar. `now` is always passed in
// so the rules are deterministic and testable.

export const RESPONSE_STATUSES: readonly ApplicationStatus[] = ["TEST", "INTERVIEW", "OFFER", "REJECTED"];
export const FOLLOW_UP_AFTER_DAYS = 14;
export const UPCOMING_WINDOW_DAYS = 14;

export type StatsApplication = {
  status: ApplicationStatus;
  channel: Channel;
  appliedAt: Date | null;
  lastContactAt: Date | null;
  /** Every status the application has ever had (from StatusChange history). */
  reachedStatuses?: readonly ApplicationStatus[];
};

export type Rate = { total: number; responded: number; rate: number | null };

export function hasResponded(app: StatsApplication): boolean {
  if (RESPONSE_STATUSES.includes(app.status)) return true;
  return app.reachedStatuses?.some((s) => RESPONSE_STATUSES.includes(s)) ?? false;
}

function rateOf(apps: StatsApplication[]): Rate {
  const counted = apps.filter((a) => a.status !== "PLANNED");
  const responded = counted.filter(hasResponded).length;
  return {
    total: counted.length,
    responded,
    rate: counted.length === 0 ? null : responded / counted.length,
  };
}

export function computeResponseRate(apps: StatsApplication[]): Rate {
  return rateOf(apps);
}

export type ChannelRate = Rate & { channel: Channel };

export function computeChannelResponseRates(apps: StatsApplication[]): ChannelRate[] {
  const byChannel = new Map<Channel, StatsApplication[]>();
  for (const app of apps) {
    const list = byChannel.get(app.channel) ?? [];
    list.push(app);
    byChannel.set(app.channel, list);
  }
  return [...byChannel]
    .map(([channel, list]) => ({ channel, ...rateOf(list) }))
    .filter((r) => r.total > 0)
    .sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0) || b.total - a.total);
}

export function isFollowUpDue(app: StatsApplication, now: Date): boolean {
  if (app.status !== "APPLIED" || !app.appliedAt || app.lastContactAt) return false;
  return istanbulDayDiff(now, app.appliedAt) >= FOLLOW_UP_AFTER_DAYS;
}

export function getFollowUpDue<T extends StatsApplication>(apps: T[], now: Date): T[] {
  return apps
    .filter((a) => isFollowUpDue(a, now))
    .sort((a, b) => a.appliedAt!.getTime() - b.appliedAt!.getTime());
}

/** The day a follow-up becomes due for an application sent on `appliedAt`. */
export function followUpDueDate(appliedAt: Date): Date {
  return new Date(addDays(appliedAt, FOLLOW_UP_AFTER_DAYS, { in: tz(APP_TZ) }).getTime());
}

export type UpcomingKind = "APPLICATION_DEADLINE" | "INTERVIEW" | "EVENT" | "EVENT_DEADLINE";

export type UpcomingItem = { kind: UpcomingKind; id: string; title: string; date: Date; daysLeft: number };

export type UpcomingApplication = {
  id: string;
  company: string;
  position: string;
  status: ApplicationStatus;
  deadline: Date | null;
  interviewAt: Date | null;
};

export type UpcomingEvent = {
  id: string;
  name: string;
  status: EventStatus;
  date: Date;
  deadline: Date | null;
};

const CLOSED_APPLICATION: readonly ApplicationStatus[] = ["REJECTED", "WITHDRAWN"];
const CLOSED_EVENT: readonly EventStatus[] = ["CANCELLED", "MISSED"];

export function getUpcomingItems(
  apps: UpcomingApplication[],
  events: UpcomingEvent[],
  now: Date,
  windowDays = UPCOMING_WINDOW_DAYS,
): UpcomingItem[] {
  const items: UpcomingItem[] = [];

  const add = (kind: UpcomingKind, id: string, title: string, date: Date | null) => {
    if (!date) return;
    const daysLeft = istanbulDayDiff(date, now);
    if (daysLeft >= 0 && daysLeft <= windowDays) items.push({ kind, id, title, date, daysLeft });
  };

  for (const app of apps) {
    const title = `${app.company} — ${app.position}`;
    if (app.status === "PLANNED") add("APPLICATION_DEADLINE", app.id, title, app.deadline);
    if (!CLOSED_APPLICATION.includes(app.status)) add("INTERVIEW", app.id, title, app.interviewAt);
  }

  for (const event of events) {
    if (event.status === "PLANNED") add("EVENT_DEADLINE", event.id, event.name, event.deadline);
    if (!CLOSED_EVENT.includes(event.status)) add("EVENT", event.id, event.name, event.date);
  }

  return items.sort((a, b) => a.date.getTime() - b.date.getTime());
}
