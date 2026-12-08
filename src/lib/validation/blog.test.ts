import { describe, expect, it } from "vitest";
import {
  DEFAULT_BLOG_AUTHOR_NAME,
  DEFAULT_BLOG_PAGE_SIZE,
  MAX_BLOG_PAGE_SIZE,
  blogPostCreateSchema,
  blogPostUpdateSchema,
  blogQuerySchema,
  formatBlogZodError,
} from "./blog";

const VALID_BLOCKS = [
  {
    type: "paragraph" as const,
    text: "Structured content keeps editorial layouts consistent.",
  },
];

describe("blog validation schemas (Spec 0007 AC-1, AC-3)", () => {
  describe("blogQuerySchema", () => {
    it("applies default pagination and parses valid filters", () => {
      expect(blogQuerySchema.parse({})).toEqual({
        q: undefined,
        status: undefined,
        category: undefined,
        featured: undefined,
        page: 1,
        pageSize: DEFAULT_BLOG_PAGE_SIZE,
      });

      expect(
        blogQuerySchema.parse({
          q: "  ppc  ",
          status: "PUBLISHED",
          category: "  Marketing  ",
          featured: "true",
          page: "2",
          pageSize: "40",
        })
      ).toEqual({
        q: "ppc",
        status: "PUBLISHED",
        category: "Marketing",
        featured: true,
        page: 2,
        pageSize: 40,
      });

      expect(blogQuerySchema.parse({ featured: "FALSE" }).featured).toBe(false);
    });

    it("normalizes empty query strings to undefined and rejects out-of-bounds or invalid values", () => {
      expect(
        blogQuerySchema.parse({ q: "   ", category: "", featured: "  " })
      ).toMatchObject({
        q: undefined,
        category: undefined,
        featured: undefined,
      });

      expect(blogQuerySchema.safeParse({ page: 0 }).success).toBe(false);
      expect(
        blogQuerySchema.safeParse({ pageSize: MAX_BLOG_PAGE_SIZE + 1 }).success
      ).toBe(false);
      expect(blogQuerySchema.safeParse({ featured: "yes" }).success).toBe(
        false
      );
      expect(blogQuerySchema.safeParse({ status: "UNKNOWN" }).success).toBe(
        false
      );
    });
  });

  describe("blogPostCreateSchema", () => {
    const validCreateInput = {
      title: "  Modern PPC Bidding Strategies  ",
      slug: "  Modern-PPC-Bidding  ",
      excerpt: "  Practical ways to reduce CPA across search campaigns.  ",
      category: "  Marketing  ",
      content: {
        blocks: VALID_BLOCKS,
      },
    };

    it("applies create defaults, deduplicates tags, and normalizes empty optional strings", () => {
      const parsed = blogPostCreateSchema.parse({
        ...validCreateInput,
        tags: ["PPC", " Google Ads ", "PPC"],
        coverImageId: "   ",
        seoTitle: "",
        seoDescription: "  ",
        publishedAt: "",
        content: {
          authorName: "  Editorial Team  ",
          authorRole: "   ",
          dateDisplay: "",
          blocks: VALID_BLOCKS,
        },
      });

      expect(parsed).toMatchObject({
        title: "Modern PPC Bidding Strategies",
        slug: "modern-ppc-bidding",
        excerpt: "Practical ways to reduce CPA across search campaigns.",
        category: "Marketing",
        tags: ["PPC", "Google Ads"],
        isFeatured: false,
        readTimeMinutes: 3,
        status: "DRAFT",
        coverImageId: null,
        seoTitle: null,
        seoDescription: null,
        publishedAt: null,
      });
      expect(parsed.content.authorName).toBe("Editorial Team");
      expect(parsed.content.authorRole).toBeUndefined();
      expect(parsed.content.dateDisplay).toBeUndefined();
      expect(parsed.content.blocks).toEqual(VALID_BLOCKS);
      expect(
        blogPostCreateSchema.parse(validCreateInput).content.authorName
      ).toBe(DEFAULT_BLOG_AUTHOR_NAME);
      expect(
        blogPostCreateSchema.safeParse({
          ...validCreateInput,
          content: { authorName: "   ", blocks: VALID_BLOCKS },
        }).success
      ).toBe(false);
    });

    it("rejects invalid ISO dates and unsafe image block URLs including # anchors", () => {
      const badDate = blogPostCreateSchema.safeParse({
        ...validCreateInput,
        publishedAt: "not-a-date",
      });
      expect(badDate.success).toBe(false);

      const anchorImage = blogPostCreateSchema.safeParse({
        ...validCreateInput,
        content: {
          authorName: "Tester",
          blocks: [
            {
              type: "image",
              src: "#placeholder-anchor",
              alt: "Invalid anchor",
            },
          ],
        },
      });
      expect(anchorImage.success).toBe(false);

      const jsImage = blogPostCreateSchema.safeParse({
        ...validCreateInput,
        content: {
          authorName: "Tester",
          blocks: [
            {
              type: "image",
              src: "javascript:alert(1)",
              alt: "XSS attempt",
            },
          ],
        },
      });
      expect(jsImage.success).toBe(false);
    });

    it("parses valid ISO datetime strings into Date instances", () => {
      const parsed = blogPostCreateSchema.parse({
        ...validCreateInput,
        publishedAt: "2026-12-08T10:00:00.000Z",
      });
      expect(parsed.publishedAt).toBeInstanceOf(Date);
      expect((parsed.publishedAt as Date).toISOString()).toBe(
        "2026-12-08T10:00:00.000Z"
      );
    });
  });

  describe("blogPostUpdateSchema", () => {
    it("is strict, omits top-level defaults on partial updates, and normalizes '' -> null / undefined", () => {
      const partial = blogPostUpdateSchema.parse({
        title: "  Updated Title  ",
        coverImageId: "",
        seoTitle: "   ",
        seoDescription: "",
        publishedAt: "",
        tags: ["SEO", "SEO", "Content"],
        content: {
          authorName: "Author",
          authorRole: "",
          dateDisplay: "   ",
          blocks: VALID_BLOCKS,
        },
      });

      expect(partial).toEqual({
        title: "Updated Title",
        coverImageId: null,
        seoTitle: null,
        seoDescription: null,
        publishedAt: null,
        tags: ["SEO", "Content"],
        content: {
          authorName: "Author",
          authorRole: undefined,
          dateDisplay: undefined,
          blocks: VALID_BLOCKS,
        },
      });
      expect(partial).not.toHaveProperty("status");
      expect(partial).not.toHaveProperty("isFeatured");
      expect(partial).not.toHaveProperty("readTimeMinutes");

      expect(
        blogPostUpdateSchema.safeParse({ templateId: "tpl-1" }).success
      ).toBe(false);
      expect(
        blogPostUpdateSchema.safeParse({ unknownKey: "value" }).success
      ).toBe(false);
    });

    it("formats Zod errors cleanly via formatBlogZodError", () => {
      const result = blogPostUpdateSchema.safeParse({
        readTimeMinutes: 0,
        unknownKey: true,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const message = formatBlogZodError(result.error);
        expect(message).toContain("readTimeMinutes");
      }
    });
  });
});
