import type { ApplicationStatus } from "@prisma/client";
import { parseDateInput, toDayKey } from "./dates";
import { RESPONSE_STATUSES } from "./stats";

export function startOfIstanbulDay(now: Date): Date {
  return parseDateInput(toDayKey(now))!;
}

type DatesOnChange = {
  from: ApplicationStatus | null; // null on creation
  to: ApplicationStatus;
  appliedAt: Date | null;
  lastContactAt: Date | null;
};

/**
 * Fills dates the user would otherwise forget: moving to APPLIED records the
 * application day, and hearing back from the company counts as contact today.
 */
export function autoFillDates(
  { from, to, appliedAt, lastContactAt }: DatesOnChange,
  now: Date,
): { appliedAt: Date | null; lastContactAt: Date | null } {
  if (from === to) return { appliedAt, lastContactAt };
  const today = startOfIstanbulDay(now);
  return {
    appliedAt: to === "APPLIED" && !appliedAt ? today : appliedAt,
    lastContactAt:
      RESPONSE_STATUSES.includes(to) && (!lastContactAt || lastContactAt < today) ? today : lastContactAt,
  };
}
