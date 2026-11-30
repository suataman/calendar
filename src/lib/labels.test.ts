import {
  ApplicationStatus,
  Channel,
  EventStatus,
  EventType,
  Track,
} from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_OPTIONS,
  CHANNEL_LABELS,
  EVENT_STATUS_LABELS,
  EVENT_TYPE_LABELS,
  TRACK_LABELS,
  enumFromLabel,
} from "./labels";

const cases = [
  ["Track", Track, TRACK_LABELS],
  ["Channel", Channel, CHANNEL_LABELS],
  ["ApplicationStatus", ApplicationStatus, APPLICATION_STATUS_LABELS],
  ["EventType", EventType, EVENT_TYPE_LABELS],
  ["EventStatus", EventStatus, EVENT_STATUS_LABELS],
] as const;

describe.each(cases)("%s labels", (_name, enumObject, labels) => {
  const values = Object.values(enumObject) as string[];
  const map = labels as Record<string, string>;

  it("has a non-empty label for every enum value", () => {
    for (const value of values) expect(map[value]?.trim()).toBeTruthy();
  });

  it("has unique labels", () => {
    const all = values.map((v) => map[v]);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("options", () => {
  it("keeps enum order", () => {
    expect(APPLICATION_STATUS_OPTIONS.map((o) => o.value)).toEqual(Object.values(ApplicationStatus));
  });
});

describe("enumFromLabel", () => {
  it("finds the enum value ignoring case and whitespace, with Turkish casing", () => {
    expect(enumFromLabel(APPLICATION_STATUS_LABELS, "  MÜLAKAT ")).toBe("INTERVIEW");
    expect(enumFromLabel(CHANNEL_LABELS, "şirket sitesi")).toBe("COMPANY_SITE");
    expect(enumFromLabel(APPLICATION_STATUS_LABELS, "GERİ ÇEKİLDİ")).toBe("WITHDRAWN");
  });

  it("matches regardless of dotted/dotless i casing", () => {
    expect(enumFromLabel(CHANNEL_LABELS, "linkedin")).toBe("LINKEDIN");
    expect(enumFromLabel(TRACK_LABELS, "it destek")).toBe("IT_SUPPORT");
    expect(enumFromLabel(TRACK_LABELS, "IT DESTEK")).toBe("IT_SUPPORT");
    expect(enumFromLabel(CHANNEL_LABELS, "KARIYER.NET")).toBe("KARIYER_NET");
  });

  it("returns undefined for unknown labels", () => {
    expect(enumFromLabel(TRACK_LABELS, "Bilinmeyen")).toBeUndefined();
  });
});
