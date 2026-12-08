import { describe, expect, it } from "vitest";
import {
  DEFAULT_PAGES_PAGE_SIZE,
  MAX_PAGES_PAGE_SIZE,
  formatPageZodError,
  normalizedOgImageUrlSchema,
  pageCreateSchema,
  pageQuerySchema,
  pageUpdateSchema,
} from "./pages";

describe("pages validation schemas (Spec 0005 AC-1, AC-3)", () => {
  describe("pageQuerySchema", () => {
    it("applies default pagination and trims search query", () => {
      const parsed = pageQuerySchema.parse({});
      expect(parsed).toEqual({
        q: undefined,
        status: undefined,
        templateKey: undefined,
        page: 1,
        pageSize: DEFAULT_PAGES_PAGE_SIZE,
      });

      const filtered = pageQuerySchema.parse({
        q: "  landing  ",
        status: "PUBLISHED",
        templateKey: "about-us",
        page: "2",
        pageSize: "30",
      });
      expect(filtered).toEqual({
        q: "landing",
        status: "PUBLISHED",
        templateKey: "about-us",
        page: 2,
        pageSize: 30,
      });
    });

    it("normalizes blank q to undefined and rejects out-of-range pageSize or invalid templateKey", () => {
      expect(pageQuerySchema.parse({ q: "   " }).q).toBeUndefined();
      expect(
        pageQuerySchema.safeParse({ pageSize: MAX_PAGES_PAGE_SIZE + 1 }).success
      ).toBe(false);
      expect(pageQuerySchema.safeParse({ page: 0 }).success).toBe(false);
      expect(
        pageQuerySchema.safeParse({ templateKey: "unknown-tpl" }).success
      ).toBe(false);
      expect(pageQuerySchema.safeParse({ status: "INVALID" }).success).toBe(
        false
      );
    });
  });

  describe("normalizedOgImageUrlSchema", () => {
    it("accepts https://, http://, and root-relative /... URLs and normalizes empty strings to null", () => {
      expect(
        normalizedOgImageUrlSchema.parse("https://cdn.example.com/og.png")
      ).toBe("https://cdn.example.com/og.png");
      expect(
        normalizedOgImageUrlSchema.parse("  /seed-assets/home/og.png  ")
      ).toBe("/seed-assets/home/og.png");
      expect(normalizedOgImageUrlSchema.parse("")).toBeNull();
      expect(normalizedOgImageUrlSchema.parse("   ")).toBeNull();
      expect(normalizedOgImageUrlSchema.parse(null)).toBeNull();
      expect(normalizedOgImageUrlSchema.parse(undefined)).toBeUndefined();
    });

    it("rejects #anchor, javascript:, data:, and protocol-relative // URLs", () => {
      for (const bad of [
        "#hero",
        "javascript:alert(1)",
        "data:image/png;base64,abc",
        "//evil.example.com/og.png",
        "relative-without-slash.png",
      ]) {
        expect(normalizedOgImageUrlSchema.safeParse(bad).success).toBe(false);
      }
    });
  });

  describe("pageCreateSchema", () => {
    const validBase = {
      title: "  Summer Promo  ",
      slug: "  Summer-Promo  ",
      templateId: "tpl-1",
      sections: { hero: { title: "Hi" } },
    };

    it("normalizes title, slug, optional SEO/OG fields, and defaults status to DRAFT", () => {
      const parsed = pageCreateSchema.parse({
        ...validBase,
        seoTitle: "   ",
        seoDescription: "",
        ogImageUrl: "",
      });

      expect(parsed).toEqual({
        title: "Summer Promo",
        slug: "summer-promo",
        templateId: "tpl-1",
        status: "DRAFT",
        sections: { hero: { title: "Hi" } },
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
      });
    });

    it("rejects #anchor or javascript: in ogImageUrl and invalid slugs", () => {
      expect(
        pageCreateSchema.safeParse({ ...validBase, ogImageUrl: "#section" })
          .success
      ).toBe(false);
      expect(
        pageCreateSchema.safeParse({
          ...validBase,
          ogImageUrl: "javascript:alert(1)",
        }).success
      ).toBe(false);
      expect(
        pageCreateSchema.safeParse({ ...validBase, slug: "Bad Slug!" }).success
      ).toBe(false);
      expect(
        pageCreateSchema.safeParse({ ...validBase, title: "   " }).success
      ).toBe(false);
    });
  });

  describe("pageUpdateSchema", () => {
    it("allows partial updates without defaulting status and preserves undefined fields", () => {
      const parsed = pageUpdateSchema.parse({
        title: "Updated Title",
      });

      expect(parsed).toEqual({ title: "Updated Title" });
      expect("status" in parsed).toBe(false);
      expect(parsed.seoTitle).toBeUndefined();
      expect(parsed.ogImageUrl).toBeUndefined();
    });

    it("normalizes empty optional strings to null when explicitly supplied", () => {
      const parsed = pageUpdateSchema.parse({
        seoTitle: "",
        seoDescription: "   ",
        ogImageUrl: "",
      });

      expect(parsed).toEqual({
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
      });
    });

    it("is strict() and rejects immutable templateId or unknown keys", () => {
      const withTemplateId = pageUpdateSchema.safeParse({
        title: "Updated",
        templateId: "tpl-2",
      });
      expect(withTemplateId.success).toBe(false);

      const withUnknownKey = pageUpdateSchema.safeParse({
        title: "Updated",
        extraField: "nope",
      });
      expect(withUnknownKey.success).toBe(false);
    });

    it("rejects #anchor and javascript: in ogImageUrl on update", () => {
      expect(
        pageUpdateSchema.safeParse({ ogImageUrl: "#top" }).success
      ).toBe(false);
      expect(
        pageUpdateSchema.safeParse({ ogImageUrl: "javascript:void(0)" }).success
      ).toBe(false);
    });
  });

  describe("formatPageZodError", () => {
    it("joins multiple Zod issues with field paths", () => {
      const result = pageCreateSchema.safeParse({
        title: "",
        slug: "INVALID SLUG",
        templateId: "",
        sections: {},
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const message = formatPageZodError(result.error);
        expect(message).toContain("title:");
        expect(message).toContain("slug:");
        expect(message).toContain("templateId:");
      }
    });
  });
});
