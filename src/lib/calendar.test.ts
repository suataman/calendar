import { describe, expect, it } from "vitest";
import { buildMonthGrid, groupByDay, monthLabel, monthRange, parseMonthParam, shiftMonth } from "./calendar";

describe("buildMonthGrid", () => {
  const now = new Date("2026-12-15T09:00:00Z");

  it("starts on Monday: December 2026 begins on Tuesday, so the first cell is 30 November", () => {
    const weeks = buildMonthGrid({ year: 2026, month: 12 }, now);
    expect(weeks[0][0]).toMatchObject({ dayKey: "2026-11-30", inMonth: false });
    expect(weeks[0][1]).toMatchObject({ dayKey: "2026-12-01", day: 1, inMonth: true });
  });

  it("has seven days in every week and ends on the last week of the month", () => {
    const weeks = buildMonthGrid({ year: 2026, month: 12 }, now);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks.at(-1)!.at(-1)!.dayKey).toBe("2027-01-03");
  });

  it("does not pad to six weeks (February 2027 has 4 weeks + overflow)", () => {
    expect(buildMonthGrid({ year: 2027, month: 2 }, now)).toHaveLength(4);
  });

  it("marks today using the Istanbul day", () => {
    const lateNight = new Date("2026-12-14T21:30:00Z"); // 15.12 00:30 Istanbul
    const cells = buildMonthGrid({ year: 2026, month: 12 }, lateNight).flat();
    expect(cells.filter((c) => c.isToday).map((c) => c.dayKey)).toEqual(["2026-12-15"]);
  });
});

describe("parseMonthParam", () => {
  const now = new Date("2026-11-30T22:00:00Z"); // 01.12 in Istanbul

  it("parses yyyy-MM", () => {
    expect(parseMonthParam("2027-03", now)).toEqual({ year: 2027, month: 3 });
  });

  it("falls back to the current Istanbul month", () => {
    expect(parseMonthParam(undefined, now)).toEqual({ year: 2026, month: 12 });
    expect(parseMonthParam("2026-13", now)).toEqual({ year: 2026, month: 12 });
    expect(parseMonthParam("0050-03", now)).toEqual({ year: 2026, month: 12 });
  });
});

describe("shiftMonth", () => {
  it("wraps across years", () => {
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
  });
});

describe("monthRange", () => {
  it("covers the visible grid in Istanbul time", () => {
    const { start, end } = monthRange({ year: 2026, month: 12 });
    expect(start.toISOString()).toBe("2026-11-29T21:00:00.000Z");
    expect(end.toISOString()).toBe("2027-01-03T21:00:00.000Z");
  });
});

describe("monthLabel", () => {
  it("is Turkish", () => {
    expect(monthLabel({ year: 2026, month: 12 })).toBe("Aralık 2026");
  });
});

describe("groupByDay", () => {
  it("groups items by Istanbul day", () => {
    const a = { id: "a", date: new Date("2026-11-30T21:30:00Z") };
    const b = { id: "b", date: new Date("2026-12-01T10:00:00Z") };
    const c = { id: "c", date: new Date("2026-11-30T20:00:00Z") };
    const groups = groupByDay([a, b, c]);
    expect(groups.get("2026-12-01")).toEqual([a, b]);
    expect(groups.get("2026-11-30")).toEqual([c]);
  });
});
