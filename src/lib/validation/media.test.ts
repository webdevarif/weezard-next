import { describe, expect, it } from "vitest";
import {
  MEDIA_FOLDERS,
  mediaImportUrlSchema,
  mediaListQuerySchema,
  mediaUpdateSchema,
  mergeMediaFolders,
} from "./media";

describe("media validation schemas", () => {
  it("applies defaults and trims search query in mediaListQuerySchema (AC-3)", () => {
    const parsed = mediaListQuerySchema.parse({ q: "  hero banner  " });
    expect(parsed).toEqual({
      page: 1,
      pageSize: 24,
      q: "hero banner",
      folder: undefined,
    });
  });

  it("rejects pageSize above 60 and unsafe folder names in mediaListQuerySchema (AC-3)", () => {
    expect(mediaListQuerySchema.safeParse({ pageSize: 61 }).success).toBe(false);
    expect(
      mediaListQuerySchema.safeParse({ folder: "../secret" }).success
    ).toBe(false);
    expect(
      mediaListQuerySchema.safeParse({ folder: "bad folder" }).success
    ).toBe(false);
    expect(
      mediaListQuerySchema.parse({ folder: "Team_Photos" }).folder
    ).toBe("team_photos");
  });

  it("requires https:// URLs in mediaImportUrlSchema (AC-2)", () => {
    expect(
      mediaImportUrlSchema.safeParse({ url: "http://example.com/a.png" }).success
    ).toBe(false);
    expect(
      mediaImportUrlSchema.safeParse({ url: "https://example.com/a.png" }).success
    ).toBe(true);
  });

  it("normalizes empty altText to null and requires at least one field in mediaUpdateSchema (AC-4)", () => {
    expect(mediaUpdateSchema.safeParse({}).success).toBe(false);
    const parsed = mediaUpdateSchema.parse({ altText: "   " });
    expect(parsed.altText).toBeNull();
  });

  it("includes testimonials in MEDIA_FOLDERS and groups seed-assets/* paths under preset folders in mergeMediaFolders (AC-3)", () => {
    expect(MEDIA_FOLDERS).toContain("testimonials");
    expect(mediaListQuerySchema.parse({ folder: "testimonials" }).folder).toBe(
      "testimonials"
    );
    expect(
      mergeMediaFolders([
        "seed-assets/about-us",
        "seed-assets/blog/hero",
        "hero-banners",
        "blog",
      ])
    ).toEqual([...MEDIA_FOLDERS, "hero-banners"]);
  });
});
