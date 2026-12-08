import { describe, expect, it } from "vitest";
import { SERVICE_TEMPLATE_KEYS } from "@/lib/validation/templates";
import {
  isNonSystemReservedServiceSlug,
  isReservedServiceSlug,
  isSystemServiceSlug,
  NON_SYSTEM_RESERVED_SERVICE_SLUGS,
  RESERVED_SERVICE_SLUGS,
  SYSTEM_SERVICE_SLUGS,
} from "./service-slugs";

describe("service-slugs (Spec 0006 AC-3, AC-4, AC-6)", () => {
  it("matches SERVICE_TEMPLATE_KEYS for SYSTEM_SERVICE_SLUGS", () => {
    expect(SYSTEM_SERVICE_SLUGS).toEqual(SERVICE_TEMPLATE_KEYS);
    expect(SYSTEM_SERVICE_SLUGS).toEqual([
      "web-design",
      "web-development",
      "digital-marketing",
    ]);
  });

  it("includes expected static redirect and builder paths in NON_SYSTEM_RESERVED_SERVICE_SLUGS", () => {
    expect(NON_SYSTEM_RESERVED_SERVICE_SLUGS).toEqual([
      "website-development",
      "new",
      "edit",
      "admin",
      "api",
    ]);
  });

  it("combines system and non-system reserved slugs in RESERVED_SERVICE_SLUGS", () => {
    for (const slug of SYSTEM_SERVICE_SLUGS) {
      expect(RESERVED_SERVICE_SLUGS).toContain(slug);
    }
    for (const slug of NON_SYSTEM_RESERVED_SERVICE_SLUGS) {
      expect(RESERVED_SERVICE_SLUGS).toContain(slug);
    }
    expect(RESERVED_SERVICE_SLUGS).toHaveLength(
      SYSTEM_SERVICE_SLUGS.length + NON_SYSTEM_RESERVED_SERVICE_SLUGS.length
    );
  });

  it("identifies system service slugs case-insensitively with trimming", () => {
    expect(isSystemServiceSlug("web-design")).toBe(true);
    expect(isSystemServiceSlug("  Web-Development  ")).toBe(true);
    expect(isSystemServiceSlug("DIGITAL-MARKETING")).toBe(true);

    expect(isSystemServiceSlug("website-development")).toBe(false);
    expect(isSystemServiceSlug("new")).toBe(false);
    expect(isSystemServiceSlug("seo-audit")).toBe(false);
  });

  it("identifies non-system reserved service slugs case-insensitively with trimming", () => {
    expect(isNonSystemReservedServiceSlug("website-development")).toBe(true);
    expect(isNonSystemReservedServiceSlug("  NEW  ")).toBe(true);
    expect(isNonSystemReservedServiceSlug("Edit")).toBe(true);
    expect(isNonSystemReservedServiceSlug("admin")).toBe(true);
    expect(isNonSystemReservedServiceSlug("API")).toBe(true);

    expect(isNonSystemReservedServiceSlug("web-design")).toBe(false);
    expect(isNonSystemReservedServiceSlug("technical-seo")).toBe(false);
  });

  it("identifies all reserved service slugs while allowing custom slugs", () => {
    expect(isReservedServiceSlug("web-design")).toBe(true);
    expect(isReservedServiceSlug("  Website-Development  ")).toBe(true);
    expect(isReservedServiceSlug("NEW")).toBe(true);
    expect(isReservedServiceSlug("admin")).toBe(true);

    expect(isReservedServiceSlug("technical-seo-audit")).toBe(false);
    expect(isReservedServiceSlug("conversion-rate-optimization")).toBe(false);
    expect(isReservedServiceSlug("")).toBe(false);
  });
});
