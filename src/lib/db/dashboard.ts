import { prisma } from "./client";

export async function loadDashboardData(now: Date) {
  // A small window before "now" keeps today's items even after their exact time passed.
  const since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const [applications, events] = await Promise.all([
    prisma.application.findMany({
      select: {
        id: true,
        company: true,
        position: true,
        status: true,
        channel: true,
        appliedAt: true,
        lastContactAt: true,
        deadline: true,
        interviewAt: true,
        statusChanges: { select: { to: true } },
      },
    }),
    prisma.event.findMany({
      where: { OR: [{ date: { gte: since } }, { deadline: { gte: since } }] },
      select: { id: true, name: true, status: true, date: true, deadline: true },
    }),
  ]);

  return {
    applications: applications.map(({ statusChanges, ...app }) => ({
      ...app,
      reachedStatuses: statusChanges.map((c) => c.to),
    })),
    events,
  };
}
