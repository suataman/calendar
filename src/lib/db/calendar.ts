import { prisma } from "./client";

/** Loads only what can appear in the visible grid [start, end). */
export async function loadCalendarData(start: Date, end: Date) {
  const range = { gte: start, lt: end };
  const [applications, events] = await Promise.all([
    prisma.application.findMany({
      where: {
        OR: [
          { deadline: range },
          { interviewAt: range },
          // Follow-up markers fall 14 days after appliedAt.
          { status: "APPLIED", lastContactAt: null, appliedAt: { not: null } },
        ],
      },
      select: {
        id: true,
        company: true,
        position: true,
        status: true,
        channel: true,
        deadline: true,
        interviewAt: true,
        appliedAt: true,
        lastContactAt: true,
      },
    }),
    prisma.event.findMany({
      where: { OR: [{ date: range }, { deadline: range }] },
      select: { id: true, name: true, status: true, date: true, deadline: true },
    }),
  ]);
  return { applications, events };
}
