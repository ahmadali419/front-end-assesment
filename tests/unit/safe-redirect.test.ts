import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "@/lib/safe-redirect";

describe("safeRedirectPath", () => {
  it("keeps paths on this site", () => {
    expect(safeRedirectPath("/requests/REQ-1001?x=1")).toBe("/requests/REQ-1001?x=1");
  });

  it("falls back to the dashboard for anything else", () => {
    for (const value of [null, "", "https://evil.example", "//evil.example", "/\\evil.example", "/.//evil.example", "javascript:alert(1)", "/login"]) {
      expect(safeRedirectPath(value)).toBe("/");
    }
  });
});
