import { describe, it, expect } from "vitest";
import { getSafeAdminRedirect } from "./redirect";

describe("getSafeAdminRedirect (AC-1)", () => {
  it("returns /admin when next is null, undefined, or empty", () => {
    expect(getSafeAdminRedirect(null)).toBe("/admin");
    expect(getSafeAdminRedirect(undefined)).toBe("/admin");
    expect(getSafeAdminRedirect("")).toBe("/admin");
  });

  it("preserves valid /admin paths with query strings and hashes", () => {
    expect(getSafeAdminRedirect("/admin")).toBe("/admin");
    expect(getSafeAdminRedirect("/admin/pages?draft=1#top")).toBe(
      "/admin/pages?draft=1#top"
    );
  });

  it("blocks protocol-relative, backslash, external, and prefix-bypass open redirects", () => {
    expect(getSafeAdminRedirect("//evil.com")).toBe("/admin");
    expect(getSafeAdminRedirect("///evil.com")).toBe("/admin");
    expect(getSafeAdminRedirect("/\\evil.com")).toBe("/admin");
    expect(getSafeAdminRedirect("https://evil.com/admin")).toBe("/admin");
    expect(getSafeAdminRedirect("/admin-evil")).toBe("/admin");
    expect(getSafeAdminRedirect("/en/admin")).toBe("/admin");
  });
});
