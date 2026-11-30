import { describe, expect, it } from "vitest";
import { buildCalendarItems } from "./calendar-items";
import { parseDateInput } from "./dates";

const day = (s: string) => parseDateInput(s)!;
const now = day("2026-12-10");

const baseApp = {
  id: "a",
  company: "Aselsan",
  position: "Stajyer",
  status: "APPLIED" as const,
  channel: "LINKEDIN" as const,
  deadline: null,
  interviewAt: null,
  appliedAt: null,
  lastContactAt: null,
};

describe("buildCalendarItems", () => {
  it("shows application deadlines for any status", () => {
    const items = buildCalendarItems([{ ...baseApp, deadline: day("2026-12-01") }], [], now);
    expect(items).toMatchObject([{ kind: "APPLICATION_DEADLINE", id: "a", href: "/basvurular/a/duzenle" }]);
  });

  it("hides interviews of rejected applications and cancelled events", () => {
    const items = buildCalendarItems(
      [{ ...baseApp, status: "REJECTED", interviewAt: day("2026-12-12") }],
      [{ id: "e", name: "Fuar", status: "CANCELLED", date: day("2026-12-12"), deadline: null }],
      now,
    );
    expect(items).toEqual([]);
  });

  it("adds a follow-up marker on the due day for applications that are due", () => {
    const items = buildCalendarItems([{ ...baseApp, appliedAt: day("2026-11-20") }], [], now);
    expect(items).toMatchObject([{ kind: "FOLLOW_UP", date: day("2026-12-04") }]);
  });

  it("does not add a follow-up marker once the company replied", () => {
    const items = buildCalendarItems(
      [{ ...baseApp, appliedAt: day("2026-11-20"), lastContactAt: day("2026-11-25") }],
      [],
      now,
    );
    expect(items).toEqual([]);
  });

  it("includes event dates and event deadlines", () => {
    const items = buildCalendarItems(
      [],
      [{ id: "e", name: "Hackathon", status: "APPLIED", date: day("2026-12-20"), deadline: day("2026-12-05") }],
      now,
    );
    expect(items.map((i) => i.kind)).toEqual(["EVENT_DEADLINE", "EVENT"]);
  });
});
