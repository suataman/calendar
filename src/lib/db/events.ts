import type { EventInput } from "@/lib/validation/event";
import { prisma } from "./client";

export function listEvents() {
  return prisma.event.findMany({ orderBy: { date: "asc" } });
}

export type EventListItem = Awaited<ReturnType<typeof listEvents>>[number];

export function getEvent(id: string) {
  return prisma.event.findUnique({ where: { id } });
}

/** Optional fields left blank in the form must clear the stored value. */
function toData(input: EventInput) {
  return {
    ...input,
    deadline: input.deadline ?? null,
    location: input.location ?? null,
    url: input.url ?? null,
    notes: input.notes ?? null,
  };
}

export function createEvent(input: EventInput) {
  return prisma.event.create({ data: toData(input) });
}

export function updateEvent(id: string, input: EventInput) {
  return prisma.event.update({ where: { id }, data: toData(input) });
}

export function deleteEvent(id: string) {
  return prisma.event.delete({ where: { id } });
}
