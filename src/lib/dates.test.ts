import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatDateTime,
  istanbulDayDiff,
  parseDateInput,
  parseDateTimeInput,
  toDateInputValue,
  toDateTimeInputValue,
  toDayKey,
} from "./dates";

describe("parseDateInput", () => {
  it("returns Istanbul midnight as a UTC instant", () => {
    expect(parseDateInput("2026-12-01")?.toISOString()).toBe("2026-11-30T21:00:00.000Z");
  });

  it("crosses the UTC year boundary correctly", () => {
    expect(parseDateInput("2027-01-01")?.toISOString()).toBe("2026-12-31T21:00:00.000Z");
  });

  it("returns null for empty or malformed input", () => {
    expect(parseDateInput("")).toBeNull();
    expect(parseDateInput("01.12.2026")).toBeNull();
    expect(parseDateInput("2026-02-30")).toBeNull();
  });
});

describe("parseDateTimeInput", () => {
  it("reads a datetime-local value as Istanbul time", () => {
    expect(parseDateTimeInput("2026-12-01T10:30")?.toISOString()).toBe("2026-12-01T07:30:00.000Z");
  });

  it("returns null for malformed input", () => {
    expect(parseDateTimeInput("2026-12-01")).toBeNull();
  });
});

describe("formatting", () => {
  it("formats dates as dd.MM.yyyy in Istanbul", () => {
    expect(formatDate(new Date("2026-11-30T21:00:00.000Z"))).toBe("01.12.2026");
  });

  it("formats date-times in Istanbul", () => {
    expect(formatDateTime(new Date("2026-12-01T07:30:00.000Z"))).toBe("01.12.2026 10:30");
  });

  it("round-trips input values", () => {
    const d = parseDateInput("2026-03-15")!;
    expect(toDateInputValue(d)).toBe("2026-03-15");
    const dt = parseDateTimeInput("2026-03-15T09:05")!;
    expect(toDateTimeInputValue(dt)).toBe("2026-03-15T09:05");
  });
});

describe("toDayKey", () => {
  it("uses the Istanbul calendar day, not the UTC day", () => {
    expect(toDayKey(new Date("2026-11-30T21:30:00.000Z"))).toBe("2026-12-01");
    expect(toDayKey(new Date("2026-11-30T20:59:59.000Z"))).toBe("2026-11-30");
  });
});

describe("istanbulDayDiff", () => {
  it("counts Istanbul calendar days between two instants", () => {
    const applied = parseDateInput("2026-11-16")!;
    expect(istanbulDayDiff(new Date("2026-11-29T21:00:30Z"), applied)).toBe(14);
    expect(istanbulDayDiff(new Date("2026-11-29T20:59:59Z"), applied)).toBe(13);
  });

  it("is negative when the first date is earlier", () => {
    expect(istanbulDayDiff(parseDateInput("2026-01-01")!, parseDateInput("2026-01-03")!)).toBe(-2);
  });
});
