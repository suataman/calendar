import { describe, expect, it } from "vitest";
import { checkBasicAuth } from "./basic-auth";

const config = { user: "umut", password: "s3cret:pass", isProduction: true };
const header = (value: string) => `Basic ${btoa(value)}`;

describe("checkBasicAuth", () => {
  it("allows correct credentials, including a colon in the password", () => {
    expect(checkBasicAuth(header("umut:s3cret:pass"), config)).toBe("allow");
  });

  it("challenges a wrong password or user", () => {
    expect(checkBasicAuth(header("umut:wrong"), config)).toBe("challenge");
    expect(checkBasicAuth(header("other:s3cret:pass"), config)).toBe(
      "challenge",
    );
  });

  it("challenges missing or malformed headers", () => {
    expect(checkBasicAuth(null, config)).toBe("challenge");
    expect(checkBasicAuth("Bearer abc", config)).toBe("challenge");
    expect(checkBasicAuth("Basic %%%", config)).toBe("challenge");
    expect(checkBasicAuth(header("no-colon"), config)).toBe("challenge");
  });

  it("fails closed in production when credentials are not configured", () => {
    const missing = { user: undefined, password: "", isProduction: true };
    expect(checkBasicAuth(header("umut:x"), missing)).toBe("misconfigured");
  });

  it("allows local development without credentials", () => {
    const local = { user: undefined, password: undefined, isProduction: false };
    expect(checkBasicAuth(null, local)).toBe("allow");
  });
});
