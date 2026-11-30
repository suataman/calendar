import { describe, expect, it } from "vitest";
import { parseApplicationFilters } from "./filters";

describe("parseApplicationFilters", () => {
  it("defaults to newest first with no filters", () => {
    expect(parseApplicationFilters({})).toEqual({
      status: undefined,
      track: undefined,
      channel: undefined,
      q: undefined,
      sort: "createdAt",
      dir: "desc",
    });
  });

  it("reads valid values and ignores unknown ones", () => {
    expect(
      parseApplicationFilters({
        durum: "INTERVIEW",
        kanal: "NOPE",
        kulvar: ["WEB", "GAME"],
        sirala: "deadline",
        yon: "asc",
        q: "  aselsan ",
      }),
    ).toEqual({ status: "INTERVIEW", track: "WEB", channel: undefined, q: "aselsan", sort: "deadline", dir: "asc" });
  });
});
