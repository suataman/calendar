import { describe, expect, it } from "vitest";
import { applicationSchema, statusChangeSchema } from "./application";
import { eventSchema } from "./event";

const validApplication = {
  company: "Baykar",
  position: "Computer Vision Intern",
  track: "CV_UAV",
  channel: "LINKEDIN",
  status: "APPLIED",
};

function errorsOf(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) {
  return Object.fromEntries((result.error?.issues ?? []).map((i) => [String(i.path[0]), i.message]));
}

describe("applicationSchema", () => {
  it("accepts a minimal valid application", () => {
    const result = applicationSchema.safeParse(validApplication);
    expect(result.success).toBe(true);
    expect(result.data?.hasReferral).toBe(false);
  });

  it("requires company and position with Turkish messages", () => {
    const result = applicationSchema.safeParse({ ...validApplication, company: "  ", position: "" });
    expect(errorsOf(result)).toMatchObject({
      company: "Şirket adı zorunludur",
      position: "Pozisyon / program adı zorunludur",
    });
  });

  it("turns empty optional strings into undefined and trims text", () => {
    const result = applicationSchema.safeParse({ ...validApplication, notes: "", nextStep: "  Mail at  ", url: "" });
    expect(result.data?.notes).toBeUndefined();
    expect(result.data?.url).toBeUndefined();
    expect(result.data?.nextStep).toBe("Mail at");
  });

  it("rejects invalid URLs in Turkish", () => {
    const result = applicationSchema.safeParse({ ...validApplication, url: "not a url" });
    expect(errorsOf(result).url).toBe("Geçerli bir bağlantı gir (https://...)");
  });

  it.each(["javascript:alert(1)", "data:text/html,x", "ftp://example.com"])("rejects non-http URL %s", (url) => {
    expect(applicationSchema.safeParse({ ...validApplication, url }).success).toBe(false);
  });

  it("parses checkbox values", () => {
    expect(applicationSchema.parse({ ...validApplication, hasReferral: "on" }).hasReferral).toBe(true);
  });

  it("rejects unknown enum values", () => {
    const result = applicationSchema.safeParse({ ...validApplication, status: "HIRED" });
    expect(errorsOf(result).status).toBe("Geçerli bir durum seç");
  });

  it("parses date inputs as Istanbul midnight", () => {
    const data = applicationSchema.parse({ ...validApplication, deadline: "2026-12-01", appliedAt: "" });
    expect(data.deadline?.toISOString()).toBe("2026-11-30T21:00:00.000Z");
    expect(data.appliedAt).toBeUndefined();
  });

  it("rejects malformed dates", () => {
    const result = applicationSchema.safeParse({ ...validApplication, deadline: "2026-02-30" });
    expect(errorsOf(result).deadline).toBe("Geçerli bir tarih gir");
  });

  it("parses the interview date-time", () => {
    const data = applicationSchema.parse({ ...validApplication, interviewAt: "2026-12-01T10:30" });
    expect(data.interviewAt?.toISOString()).toBe("2026-12-01T07:30:00.000Z");
  });
});

describe("statusChangeSchema", () => {
  it("requires an id and a valid status", () => {
    expect(statusChangeSchema.safeParse({ id: "abc", status: "OFFER" }).success).toBe(true);
    expect(statusChangeSchema.safeParse({ id: "", status: "OFFER" }).success).toBe(false);
  });
});

describe("eventSchema", () => {
  const validEvent = { name: "Teknofest Hackathon", type: "HACKATHON", date: "2026-12-10", status: "PLANNED" };

  it("accepts a valid event", () => {
    expect(eventSchema.safeParse(validEvent).success).toBe(true);
  });

  it("requires name and date", () => {
    const result = eventSchema.safeParse({ ...validEvent, name: "", date: "" });
    expect(errorsOf(result)).toMatchObject({
      name: "Etkinlik adı zorunludur",
      date: "Etkinlik tarihi zorunludur",
    });
  });

  it("allows a deadline after the event date", () => {
    expect(eventSchema.safeParse({ ...validEvent, deadline: "2026-12-20" }).success).toBe(true);
  });
});
