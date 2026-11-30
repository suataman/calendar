import type { ApplicationStatus, Prisma } from "@prisma/client";
import type { ApplicationFilters } from "@/lib/filters";
import { autoFillDates } from "@/lib/status-rules";
import type { ApplicationInput } from "@/lib/validation/application";
import { prisma } from "./client";

export function listApplications(filters: ApplicationFilters) {
  const where: Prisma.ApplicationWhereInput = {
    status: filters.status,
    track: filters.track,
    channel: filters.channel,
    ...(filters.q && {
      OR: [
        { company: { contains: filters.q, mode: "insensitive" } },
        { position: { contains: filters.q, mode: "insensitive" } },
      ],
    }),
  };
  return prisma.application.findMany({
    where,
    // Empty dates go last in both directions so the list stays useful.
    orderBy:
      filters.sort === "createdAt"
        ? { createdAt: filters.dir }
        : [{ [filters.sort]: { sort: filters.dir, nulls: "last" } }, { createdAt: "desc" }],
  });
}

export type ApplicationListItem = Awaited<ReturnType<typeof listApplications>>[number];

export function getApplication(id: string) {
  return prisma.application.findUnique({ where: { id } });
}

/** Optional fields left blank in the form must clear the stored value. */
function toData(input: ApplicationInput) {
  return {
    ...input,
    deadline: input.deadline ?? null,
    appliedAt: input.appliedAt ?? null,
    lastContactAt: input.lastContactAt ?? null,
    interviewAt: input.interviewAt ?? null,
    nextStep: input.nextStep ?? null,
    documentVersion: input.documentVersion ?? null,
    url: input.url ?? null,
    notes: input.notes ?? null,
  };
}

export function createApplication(input: ApplicationInput, now = new Date()) {
  const data = toData(input);
  const dates = autoFillDates({ from: null, to: data.status, ...pickDates(data) }, now);
  return prisma.application.create({
    data: {
      ...data,
      ...dates,
      statusChanges: { create: { from: null, to: data.status, changedAt: now } },
    },
  });
}

function pickDates(d: { appliedAt: Date | null; lastContactAt: Date | null }) {
  return { appliedAt: d.appliedAt, lastContactAt: d.lastContactAt };
}

export function updateApplication(id: string, input: ApplicationInput, now = new Date()) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.application.findUniqueOrThrow({
      where: { id },
      select: { status: true, lastContactAt: true },
    });
    const data = toData(input);
    const dates = autoFillDates({ from: current.status, to: data.status, ...pickDates(data) }, now);
    // A contact date typed in this same edit wins over the automatic "today".
    const userChangedContact = data.lastContactAt?.getTime() !== current.lastContactAt?.getTime();
    if (userChangedContact && data.lastContactAt) dates.lastContactAt = data.lastContactAt;
    const updated = await tx.application.update({ where: { id }, data: { ...data, ...dates } });
    if (current.status !== data.status) {
      await tx.statusChange.create({
        data: { applicationId: id, from: current.status, to: data.status, changedAt: now },
      });
    }
    return updated;
  });
}

export function changeApplicationStatus(id: string, status: ApplicationStatus, note?: string, now = new Date()) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.application.findUniqueOrThrow({
      where: { id },
      select: { status: true, appliedAt: true, lastContactAt: true },
    });
    if (current.status === status) return;
    const dates = autoFillDates({ from: current.status, to: status, ...pickDates(current) }, now);
    await tx.application.update({ where: { id }, data: { status, ...dates } });
    await tx.statusChange.create({
      data: { applicationId: id, from: current.status, to: status, changedAt: now, note },
    });
  });
}

export function deleteApplication(id: string) {
  return prisma.application.delete({ where: { id } });
}
