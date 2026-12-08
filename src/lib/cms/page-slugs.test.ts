import { describe, expect, it } from "vitest";
import {
  isReservedPageSlug,
  isSystemPageSlug,
  RESERVED_PAGE_SLUGS,
  SYSTEM_PAGE_SLUGS,
} from "./page-slugs";
import { PAGE_TEMPLATE_KEYS } from "@/lib/validation/templates";

describe("page-slugs (Spec 0005 AC-3, AC-4, AC-6)", () => {
  it("matches PAGE_TEMPLATE_KEYS for SYSTEM_PAGE_SLUGS", () => {
    expect(SYSTEM_PAGE_SLUGS).toEqual(PAGE_TEMPLATE_KEYS);
    expect(SYSTEM_PAGE_SLUGS).toHaveLength(8);
  });

  it("includes all 8 system slugs plus static/platform paths in RESERVED_PAGE_SLUGS", () => {
    for (const slug of SYSTEM_PAGE_SLUGS) {
      expect(RESERVED_PAGE_SLUGS).toContain(slug);
    }

    const platformReserved = [
      "blogs",
      "en",
      "pt",
      "admin",
      "api",
      "_next",
      "_vercel",
      "seed-assets",
      "favicon.ico",
      "robots.txt",
      "sitemap.xml",
      "manifest.webmanifest",
      "site.webmanifest",
    ];
    for (const slug of platformReserved) {
      expect(RESERVED_PAGE_SLUGS).toContain(slug);
    }
  });

  it("identifies system page slugs case-insensitively and trims whitespace", () => {
    expect(isSystemPageSlug("home")).toBe(true);
    expect(isSystemPageSlug("  About-Us  ")).toBe(true);
    expect(isSystemPageSlug("PRICING")).toBe(true);
    expect(isSystemPageSlug("services")).toBe(true);

    // Reserved non-system slugs are NOT system pages
    expect(isSystemPageSlug("admin")).toBe(false);
    expect(isSystemPageSlug("blogs")).toBe(false);
    expect(isSystemPageSlug("summer-promo")).toBe(false);
  });

  it("identifies reserved page slugs case-insensitively while allowing custom slugs", () => {
    expect(isReservedPageSlug("home")).toBe(true);
    expect(isReservedPageSlug("  Pricing ")).toBe(true);
    expect(isReservedPageSlug("ADMIN")).toBe(true);
    expect(isReservedPageSlug("en")).toBe(true);
    expect(isReservedPageSlug("pt")).toBe(true);
    expect(isReservedPageSlug("robots.txt")).toBe(true);

    expect(isReservedPageSlug("summer-promo")).toBe(false);
    expect(isReservedPageSlug("black-friday-2026")).toBe(false);
    expect(isReservedPageSlug("")).toBe(false);
  });
});
