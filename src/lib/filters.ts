import { ApplicationStatus, Channel, Track } from "@prisma/client";

export const SORT_FIELDS = ["createdAt", "deadline", "appliedAt"] as const;
export type SortField = (typeof SORT_FIELDS)[number];
export type SortDir = "asc" | "desc";

export type ApplicationFilters = {
  status?: ApplicationStatus;
  track?: Track;
  channel?: Channel;
  q?: string;
  sort: SortField;
  dir: SortDir;
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(raw: string | string[] | undefined): string | undefined {
  return Array.isArray(raw) ? raw[0] : raw;
}

function pick<T extends string>(values: readonly T[], raw: string | string[] | undefined): T | undefined {
  const value = first(raw);
  return values.find((v) => v === value);
}

/** Reads list filters from the URL; unknown values are ignored instead of failing. */
export function parseApplicationFilters(params: SearchParams): ApplicationFilters {
  const q = first(params.q)?.trim();
  return {
    status: pick(Object.values(ApplicationStatus), params.durum),
    track: pick(Object.values(Track), params.kulvar),
    channel: pick(Object.values(Channel), params.kanal),
    q: q || undefined,
    sort: pick(SORT_FIELDS, params.sirala) ?? "createdAt",
    dir: pick(["asc", "desc"] as const, params.yon) ?? "desc",
  };
}
