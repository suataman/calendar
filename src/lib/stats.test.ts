import { describe, expect, it } from "vitest";
import { parseDateInput } from "./dates";
import {
  type StatsApplication,
  type UpcomingApplication,
  type UpcomingEvent,
  computeChannelResponseRates,
  computeResponseRate,
  followUpDueDate,
  getFollowUpDue,
  getUpcomingItems,
  hasResponded,
  isFollowUpDue,
} from "./stats";

const day = (s: string) => parseDateInput(s)!;

function app(overrides: Partial<StatsApplication> = {}): StatsApplication {
  return { status: "APPLIED", channel: "LINKEDIN", appliedAt: null, lastContactAt: null, ...overrides };
}

describe("hasResponded", () => {
  it.each(["TEST", "INTERVIEW", "OFFER", "REJECTED"] as const)("counts %s as a response", (status) => {
    expect(hasResponded(app({ status }))).toBe(true);
  });

  it.each(["APPLIED", "NO_RESPONSE", "WITHDRAWN", "PLANNED"] as const)("does not count %s", (status) => {
    expect(hasResponded(app({ status }))).toBe(false);
  });

  it("counts a withdrawn application that once reached an interview", () => {
    expect(hasResponded(app({ status: "WITHDRAWN", reachedStatuses: ["APPLIED", "INTERVIEW"] }))).toBe(true);
  });
});

describe("computeResponseRate", () => {
  it("returns a null rate for no applications", () => {
    expect(computeResponseRate([])).toEqual({ total: 0, responded: 0, rate: null });
  });

  it("excludes planned applications from the total", () => {
    expect(computeResponseRate([app({ status: "PLANNED" }), app({ status: "OFFER" })])).toEqual({
      total: 1,
      responded: 1,
      rate: 1,
    });
  });

  it("excludes an application moved back to planned even if it once responded", () => {
    expect(computeResponseRate([app({ status: "PLANNED", reachedStatuses: ["INTERVIEW"] })]).total).toBe(0);
  });

  it("counts withdrawn and no-response in the total only", () => {
    const result = computeResponseRate([
      app({ status: "WITHDRAWN" }),
      app({ status: "NO_RESPONSE" }),
      app({ status: "INTERVIEW" }),
    ]);
    expect(result.total).toBe(3);
    expect(result.responded).toBe(1);
    expect(result.rate).toBeCloseTo(1 / 3);
  });
});

describe("computeChannelResponseRates", () => {
  it("omits channels with only planned applications", () => {
    const rates = computeChannelResponseRates([app({ channel: "YOUTHALL", status: "PLANNED" })]);
    expect(rates).toEqual([]);
  });

  it("sorts by rate, then by total", () => {
    const rates = computeChannelResponseRates([
      app({ channel: "LINKEDIN", status: "APPLIED" }),
      app({ channel: "LINKEDIN", status: "TEST" }),
      app({ channel: "REFERRAL", status: "INTERVIEW" }),
      app({ channel: "KARIYER_NET", status: "REJECTED" }),
      app({ channel: "KARIYER_NET", status: "OFFER" }),
    ]);
    expect(rates.map((r) => r.channel)).toEqual(["KARIYER_NET", "REFERRAL", "LINKEDIN"]);
    expect(rates[2]).toEqual({ channel: "LINKEDIN", total: 2, responded: 1, rate: 0.5 });
  });
});

describe("isFollowUpDue", () => {
  const applied = app({ appliedAt: day("2026-11-16") });

  it("is due just after Istanbul midnight on day 14 (UTC date is still the day before)", () => {
    expect(isFollowUpDue(applied, new Date("2026-11-29T21:00:30Z"))).toBe(true);
  });

  it("is not due one second before Istanbul midnight on day 14", () => {
    expect(isFollowUpDue(applied, new Date("2026-11-29T20:59:59Z"))).toBe(false);
  });

  it("is not due when a contact was recorded", () => {
    expect(isFollowUpDue({ ...applied, lastContactAt: day("2026-11-20") }, day("2026-12-06"))).toBe(false);
  });

  it.each(["NO_RESPONSE", "INTERVIEW", "PLANNED"] as const)("is not due for status %s", (status) => {
    expect(isFollowUpDue({ ...applied, status }, day("2026-12-06"))).toBe(false);
  });

  it("is not due without an applied date or with a future one", () => {
    expect(isFollowUpDue(app(), day("2026-12-06"))).toBe(false);
    expect(isFollowUpDue(app({ appliedAt: day("2027-01-01") }), day("2026-12-06"))).toBe(false);
  });
});

describe("getFollowUpDue", () => {
  it("returns due applications, oldest first", () => {
    const a = app({ appliedAt: day("2026-11-01") });
    const b = app({ appliedAt: day("2026-10-01") });
    const c = app({ appliedAt: day("2026-11-25") });
    expect(getFollowUpDue([a, b, c], day("2026-11-30"))).toEqual([b, a]);
  });
});

describe("followUpDueDate", () => {
  it("is 14 Istanbul days after the applied date", () => {
    expect(followUpDueDate(day("2026-11-16")).toISOString()).toBe(day("2026-11-30").toISOString());
  });
});

describe("getUpcomingItems", () => {
  const now = new Date("2026-11-30T09:00:00Z");

  function application(overrides: Partial<UpcomingApplication> = {}): UpcomingApplication {
    return {
      id: "a",
      company: "Aselsan",
      position: "Stajyer",
      status: "PLANNED",
      deadline: null,
      interviewAt: null,
      ...overrides,
    };
  }

  function event(overrides: Partial<UpcomingEvent> = {}): UpcomingEvent {
    return { id: "e", name: "Hackathon", status: "PLANNED", date: day("2026-12-05"), deadline: null, ...overrides };
  }

  it("includes today (0 days left) and today + 14, excludes today + 15 and yesterday", () => {
    const items = getUpcomingItems(
      [
        application({ id: "today", deadline: day("2026-11-30") }),
        application({ id: "edge", deadline: day("2026-12-14") }),
        application({ id: "late", deadline: day("2026-12-15") }),
        application({ id: "past", deadline: day("2026-11-29") }),
      ],
      [],
      now,
    );
    expect(items.map((i) => [i.id, i.daysLeft])).toEqual([
      ["today", 0],
      ["edge", 14],
    ]);
  });

  it("keeps an Istanbul 23:30 deadline on its own day", () => {
    const deadline = new Date("2026-12-01T20:30:00Z"); // 23:30 Istanbul on 01.12
    const [item] = getUpcomingItems([application({ deadline })], [], now);
    expect(item.daysLeft).toBe(1);
  });

  it("shows application deadlines only while planned", () => {
    for (const status of ["APPLIED", "OFFER", "NO_RESPONSE"] as const) {
      expect(getUpcomingItems([application({ status, deadline: day("2026-12-03") })], [], now)).toEqual([]);
    }
  });

  it("includes interviews unless rejected or withdrawn", () => {
    const interviewAt = new Date("2026-12-02T07:30:00Z");
    const items = getUpcomingItems(
      [
        application({ id: "i1", status: "INTERVIEW", interviewAt }),
        application({ id: "i2", status: "WITHDRAWN", interviewAt }),
      ],
      [],
      now,
    );
    expect(items).toEqual([
      { kind: "INTERVIEW", id: "i1", title: "Aselsan — Stajyer", date: interviewAt, daysLeft: 2 },
    ]);
  });

  it("excludes cancelled and missed events, and shows event deadlines only while planned", () => {
    const items = getUpcomingItems(
      [],
      [
        event({ id: "ok", deadline: day("2026-12-01") }),
        event({ id: "applied", status: "APPLIED", deadline: day("2026-12-01") }),
        event({ id: "cancelled", status: "CANCELLED" }),
        event({ id: "missed", status: "MISSED" }),
      ],
      now,
    );
    expect(items.map((i) => `${i.kind}:${i.id}`)).toEqual([
      "EVENT_DEADLINE:ok",
      "EVENT:ok",
      "EVENT:applied",
    ]);
  });

  it("sorts everything by date", () => {
    const items = getUpcomingItems(
      [application({ id: "a", deadline: day("2026-12-04") })],
      [event({ id: "e", date: day("2026-12-02") })],
      now,
    );
    expect(items.map((i) => i.id)).toEqual(["e", "a"]);
  });
});
