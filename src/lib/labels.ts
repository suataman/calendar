import type { CalendarItemKind } from "./calendar-items";
import {
  ApplicationStatus,
  Channel,
  EventStatus,
  EventType,
  Track,
} from "@prisma/client";

// Single source of truth for Turkish UI labels. `satisfies` makes the compiler
// fail if a new enum value is added without a label.

export const TRACK_LABELS = {
  CV_UAV: "Bilgisayarlı görü / İHA",
  DATA_SCIENCE_ML: "Veri bilimi / ML",
  WEB: "Web",
  IT_SUPPORT: "IT destek",
  GAME: "Oyun",
  OTHER: "Diğer",
} as const satisfies Record<Track, string>;

export const CHANNEL_LABELS = {
  COMPANY_SITE: "Şirket sitesi",
  LINKEDIN: "LinkedIn",
  KARIYER_NET: "Kariyer.net",
  YOUTHALL: "Youthall",
  CODERSPACE: "Coderspace",
  TECHCAREER: "Techcareer",
  REFERRAL: "Referans",
  DIRECT_CONTACT: "Doğrudan iletişim",
  OTHER: "Diğer",
} as const satisfies Record<Channel, string>;

export const APPLICATION_STATUS_LABELS = {
  PLANNED: "Planlanıyor",
  APPLIED: "Başvuruldu",
  NO_RESPONSE: "Dönüş yok",
  TEST: "Test",
  INTERVIEW: "Mülakat",
  OFFER: "Teklif",
  REJECTED: "Red",
  WITHDRAWN: "Geri çekildi",
} as const satisfies Record<ApplicationStatus, string>;

export const EVENT_TYPE_LABELS = {
  HIRING_CHALLENGE: "Hiring challenge",
  HACKATHON: "Hackathon",
  BOOTCAMP: "Bootcamp",
  MEETUP: "Meetup",
  FAIR: "Kariyer fuarı",
  CAREER_DAY: "Kariyer günü",
  WEBINAR: "Webinar",
  OTHER: "Diğer",
} as const satisfies Record<EventType, string>;

export const EVENT_STATUS_LABELS = {
  PLANNED: "Planlanıyor",
  APPLIED: "Başvuruldu",
  ATTENDED: "Katıldım",
  MISSED: "Kaçırdım",
  CANCELLED: "İptal",
} as const satisfies Record<EventStatus, string>;

export const APPLICATION_STATUS_BADGE_CLASSES = {
  PLANNED: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  APPLIED: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  NO_RESPONSE: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
  TEST: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  INTERVIEW: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  OFFER: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  REJECTED: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  WITHDRAWN: "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400",
} as const satisfies Record<ApplicationStatus, string>;

export const EVENT_STATUS_BADGE_CLASSES = {
  PLANNED: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  APPLIED: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  ATTENDED: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  MISSED: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  CANCELLED: "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400",
} as const satisfies Record<EventStatus, string>;

export type Option<T extends string> = { value: T; label: string };

function toOptions<T extends string>(labels: Record<T, string>): Option<T>[] {
  return (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));
}

export const TRACK_OPTIONS = toOptions(TRACK_LABELS);
export const CHANNEL_OPTIONS = toOptions(CHANNEL_LABELS);
export const APPLICATION_STATUS_OPTIONS = toOptions(APPLICATION_STATUS_LABELS);
export const EVENT_TYPE_OPTIONS = toOptions(EVENT_TYPE_LABELS);
export const EVENT_STATUS_OPTIONS = toOptions(EVENT_STATUS_LABELS);

function normalize(label: string): string {
  // Fold dotless ı so "IT", "it" and "İT" all match regardless of locale casing.
  return label.trim().toLocaleLowerCase("tr-TR").replaceAll("ı", "i");
}

/** Reverse lookup (label → enum value), case-insensitive. Used by CSV import. */
export function enumFromLabel<T extends string>(
  labels: Record<T, string>,
  label: string,
): T | undefined {
  const target = normalize(label);
  return (Object.keys(labels) as T[]).find((key) => normalize(labels[key]) === target);
}

// Calendar and dashboard date kinds.
export const DATE_KIND_LABELS = {
  APPLICATION_DEADLINE: "Son başvuru",
  INTERVIEW: "Mülakat",
  EVENT: "Etkinlik",
  EVENT_DEADLINE: "Etkinlik son başvuru",
  FOLLOW_UP: "Takip zamanı",
} as const satisfies Record<CalendarItemKind, string>;

export const DATE_KIND_CLASSES = {
  APPLICATION_DEADLINE: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  INTERVIEW: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  EVENT: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  EVENT_DEADLINE: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
  FOLLOW_UP: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
} as const satisfies Record<CalendarItemKind, string>;
