import { describe, expect, it } from "vitest";
import { parseDateInput } from "./dates";
import { autoFillDates, startOfIstanbulDay } from "./status-rules";

const day = (s: string) => parseDateInput(s)!;
const now = new Date("2026-11-30T22:30:00Z"); // 01.12.2026 01:30 Istanbul
const today = day("2026-12-01");

describe("startOfIstanbulDay", () => {
  it("returns Istanbul midnight of the current Istanbul day", () => {
    expect(startOfIstanbulDay(now).toISOString()).toBe(today.toISOString());
  });
});

describe("autoFillDates", () => {
  it("changes nothing when the status is unchanged", () => {
    expect(autoFillDates({ from: "APPLIED", to: "APPLIED", appliedAt: null, lastContactAt: null }, now)).toEqual({
      appliedAt: null,
      lastContactAt: null,
    });
  });

  it("sets appliedAt to today when moving to APPLIED without one", () => {
    expect(autoFillDates({ from: "PLANNED", to: "APPLIED", appliedAt: null, lastContactAt: null }, now)).toEqual({
      appliedAt: today,
      lastContactAt: null,
    });
  });

  it("keeps an existing appliedAt", () => {
    const appliedAt = day("2026-11-20");
    expect(autoFillDates({ from: "PLANNED", to: "APPLIED", appliedAt, lastContactAt: null }, now).appliedAt).toBe(appliedAt);
  });

  it("treats creation (from null) as a change", () => {
    expect(autoFillDates({ from: null, to: "APPLIED", appliedAt: null, lastContactAt: null }, now).appliedAt).toEqual(today);
  });

  it.each(["TEST", "INTERVIEW", "OFFER", "REJECTED"] as const)("sets lastContactAt to today on %s", (to) => {
    const result = autoFillDates({ from: "APPLIED", to, appliedAt: null, lastContactAt: day("2026-11-10") }, now);
    expect(result.lastContactAt).toEqual(today);
  });

  it("does not move a lastContactAt that is already today or later", () => {
    const later = day("2026-12-03");
    expect(autoFillDates({ from: "APPLIED", to: "INTERVIEW", appliedAt: null, lastContactAt: later }, now).lastContactAt).toBe(later);
  });

  it("does not touch lastContactAt for non-response statuses", () => {
    expect(autoFillDates({ from: "APPLIED", to: "WITHDRAWN", appliedAt: null, lastContactAt: null }, now).lastContactAt).toBeNull();
  });
});
