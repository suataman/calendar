import type { ApplicationStatus, EventStatus } from "@prisma/client";
import { type StatsApplication, type UpcomingKind, followUpDueDate, isFollowUpDue } from "./stats";

export type CalendarItemKind = UpcomingKind | "FOLLOW_UP";

export type CalendarItem = { kind: CalendarItemKind; id: string; title: string; date: Date; href: string };

export type CalendarApplication = StatsApplication & {
  id: string;
  company: string;
  position: string;
  deadline: Date | null;
  interviewAt: Date | null;
};

export type CalendarEvent = { id: string; name: string; status: EventStatus; date: Date; deadline: Date | null };

const CLOSED_APPLICATION: readonly ApplicationStatus[] = ["REJECTED", "WITHDRAWN"];

/**
 * Unlike the 14-day dashboard list, the calendar keeps past deadlines for
 * context and marks the day a follow-up became due.
 */
export function buildCalendarItems(apps: CalendarApplication[], events: CalendarEvent[], now: Date): CalendarItem[] {
  const items: CalendarItem[] = [];

  for (const app of apps) {
    const title = `${app.company} — ${app.position}`;
    const href = `/basvurular/${app.id}/duzenle`;
    if (app.deadline) items.push({ kind: "APPLICATION_DEADLINE", id: app.id, title, date: app.deadline, href });
    if (app.interviewAt && !CLOSED_APPLICATION.includes(app.status)) {
      items.push({ kind: "INTERVIEW", id: app.id, title, date: app.interviewAt, href });
    }
    if (app.appliedAt && isFollowUpDue(app, now)) {
      items.push({ kind: "FOLLOW_UP", id: app.id, title, date: followUpDueDate(app.appliedAt), href });
    }
  }

  for (const event of events) {
    if (event.status === "CANCELLED") continue;
    const href = `/etkinlikler/${event.id}/duzenle`;
    if (event.deadline) {
      items.push({ kind: "EVENT_DEADLINE", id: event.id, title: event.name, date: event.deadline, href });
    }
    items.push({ kind: "EVENT", id: event.id, title: event.name, date: event.date, href });
  }

  return items.sort((a, b) => a.date.getTime() - b.date.getTime());
}
