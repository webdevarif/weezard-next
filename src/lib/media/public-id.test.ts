import { describe, expect, it } from "vitest";
import { buildPublicId, sanitizeFilename } from "./public-id";

describe("media publicId and filename helpers", () => {
  it("generates unique weezard/<folder>/<slug>-<shortId> public IDs (AC-1)", () => {
    const first = buildPublicId("blog", "My Hero Banner (Final)!.png");
    const second = buildPublicId("blog", "My Hero Banner (Final)!.png");

    expect(first).toMatch(/^weezard\/blog\/my-hero-banner-final-[a-f0-9]{8}$/);
    expect(second).toMatch(/^weezard\/blog\/my-hero-banner-final-[a-f0-9]{8}$/);
    expect(first).not.toBe(second);
  });

  it("falls back to asset stem when filename has no ASCII alphanumeric characters (AC-1)", () => {
    const id = buildPublicId("general", "!!!.png");
    expect(id).toMatch(/^weezard\/general\/asset-[a-f0-9]{8}$/);
  });

  it("sanitizes filenames and enforces extension matching detected MIME type (AC-1)", () => {
    expect(sanitizeFilename("../evil/photo.jpeg", "image/png")).toBe("photo.png");
    expect(sanitizeFilename("", "image/webp", "imported-image")).toBe(
      "imported-image.webp"
    );
  });
});
