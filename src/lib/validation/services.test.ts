import { describe, expect, it } from "vitest";
import {
  DEFAULT_SERVICES_PAGE_SIZE,
  MAX_SERVICES_PAGE_SIZE,
  formatServiceZodError,
  normalizedOptionalIdSchema,
  serviceCreateSchema,
  serviceQuerySchema,
  serviceUpdateSchema,
} from "./services";

describe("services validation schemas (Spec 0006 AC-1, AC-3)", () => {
  describe("serviceQuerySchema", () => {
    it("applies default pagination and trims query params", () => {
      expect(serviceQuerySchema.parse({})).toEqual({
        q: undefined,
        status: undefined,
        templateKey: undefined,
        page: 1,
        pageSize: DEFAULT_SERVICES_PAGE_SIZE,
      });

      expect(
        serviceQuerySchema.parse({
          q: "  seo audit  ",
          status: "PUBLISHED",
          templateKey: "digital-marketing",
          page: "2",
          pageSize: "30",
        })
      ).toEqual({
        q: "seo audit",
        status: "PUBLISHED",
        templateKey: "digital-marketing",
        page: 2,
        pageSize: 30,
      });
    });

    it("normalizes blank search query to undefined and rejects invalid bounds or enums", () => {
      expect(serviceQuerySchema.parse({ q: "   " }).q).toBeUndefined();
      expect(
        serviceQuerySchema.safeParse({ pageSize: MAX_SERVICES_PAGE_SIZE + 1 })
          .success
      ).toBe(false);
      expect(serviceQuerySchema.safeParse({ page: 0 }).success).toBe(false);
      expect(
        serviceQuerySchema.safeParse({ templateKey: "blog" }).success
      ).toBe(false);
      expect(
        serviceQuerySchema.safeParse({ status: "UNKNOWN" }).success
      ).toBe(false);
    });
  });

  describe("normalizedOptionalIdSchema", () => {
    it("trims strings, normalizes empty strings to null, and preserves null/undefined", () => {
      expect(normalizedOptionalIdSchema.parse("  media-123  ")).toBe(
        "media-123"
      );
      expect(normalizedOptionalIdSchema.parse("")).toBeNull();
      expect(normalizedOptionalIdSchema.parse("   ")).toBeNull();
      expect(normalizedOptionalIdSchema.parse(null)).toBeNull();
      expect(normalizedOptionalIdSchema.parse(undefined)).toBeUndefined();
    });
  });

  describe("serviceCreateSchema", () => {
    const validBase = {
      title: "  Technical SEO Audit  ",
      slug: "  Technical-SEO-Audit  ",
      shortDescription: "  Deep crawlability and Core Web Vitals optimization.  ",
      templateId: "tpl-dm",
      sections: { hero: { title: "Technical SEO" } },
    };

    it("normalizes strings, defaults status to DRAFT and sortOrder to 0, and maps empty optional fields to null", () => {
      const parsed = serviceCreateSchema.parse({
        ...validBase,
        heroImageId: "",
        seoTitle: "   ",
        seoDescription: "",
      });

      expect(parsed).toEqual({
        title: "Technical SEO Audit",
        slug: "technical-seo-audit",
        shortDescription: "Deep crawlability and Core Web Vitals optimization.",
        templateId: "tpl-dm",
        status: "DRAFT",
        sortOrder: 0,
        heroImageId: null,
        sections: { hero: { title: "Technical SEO" } },
        seoTitle: null,
        seoDescription: null,
      });
    });

    it("rejects empty required fields, invalid slugs, negative sortOrder, and oversized SEO text", () => {
      expect(
        serviceCreateSchema.safeParse({ ...validBase, title: "   " }).success
      ).toBe(false);
      expect(
        serviceCreateSchema.safeParse({ ...validBase, slug: "Bad Slug!" })
          .success
      ).toBe(false);
      expect(
        serviceCreateSchema.safeParse({ ...validBase, shortDescription: "" })
          .success
      ).toBe(false);
      expect(
        serviceCreateSchema.safeParse({ ...validBase, sortOrder: -1 }).success
      ).toBe(false);
      expect(
        serviceCreateSchema.safeParse({
          ...validBase,
          seoTitle: "a".repeat(161),
        }).success
      ).toBe(false);
      expect(
        serviceCreateSchema.safeParse({
          ...validBase,
          seoDescription: "a".repeat(321),
        }).success
      ).toBe(false);
    });
  });

  describe("serviceUpdateSchema", () => {
    it("allows partial updates without defaulting status or sortOrder and preserves undefined fields", () => {
      const parsed = serviceUpdateSchema.parse({
        title: "Updated Service",
      });

      expect(parsed).toEqual({ title: "Updated Service" });
      expect("status" in parsed).toBe(false);
      expect("sortOrder" in parsed).toBe(false);
      expect(parsed.heroImageId).toBeUndefined();
      expect(parsed.seoTitle).toBeUndefined();
      expect(parsed.seoDescription).toBeUndefined();
    });

    it("normalizes empty optional heroImageId, seoTitle, and seoDescription strings to null", () => {
      const parsed = serviceUpdateSchema.parse({
        heroImageId: "   ",
        seoTitle: "",
        seoDescription: "  ",
      });

      expect(parsed).toEqual({
        heroImageId: null,
        seoTitle: null,
        seoDescription: null,
      });
    });

    it("is strict() and rejects templateId or unknown keys", () => {
      const withTemplateId = serviceUpdateSchema.safeParse({
        title: "Updated",
        templateId: "tpl-other",
      });
      expect(withTemplateId.success).toBe(false);

      const withUnknownKey = serviceUpdateSchema.safeParse({
        title: "Updated",
        unknownField: true,
      });
      expect(withUnknownKey.success).toBe(false);
    });
  });

  describe("formatServiceZodError", () => {
    it("formats nested validation issues with field paths", () => {
      const result = serviceCreateSchema.safeParse({
        title: "",
        slug: "BAD SLUG",
        shortDescription: "",
        templateId: "",
        sections: {},
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        const message = formatServiceZodError(result.error);
        expect(message).toContain("title:");
        expect(message).toContain("slug:");
        expect(message).toContain("shortDescription:");
        expect(message).toContain("templateId:");
      }
    });
  });
});
