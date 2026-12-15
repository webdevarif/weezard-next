import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockRevalidatePath } = vi.hoisted(() => ({
  mockRevalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

import { estimateBlogReadTimeMinutes } from "./blog-read-time";
import {
  getPublicBlogRevalidationPaths,
  revalidatePublicBlogPaths,
} from "./blog-revalidate";
import { isReservedBlogSlug, RESERVED_BLOG_SLUGS } from "./blog-slugs";
import { extractBlogToc } from "./blog-toc";

describe("blog domain helpers (Spec 0007 AC-2, AC-3, AC-4, AC-7)", () => {
  describe("isReservedBlogSlug", () => {
    it("recognizes all reserved blog slugs regardless of case or surrounding whitespace", () => {
      for (const reserved of RESERVED_BLOG_SLUGS) {
        expect(isReservedBlogSlug(reserved)).toBe(true);
        expect(isReservedBlogSlug(`  ${reserved.toUpperCase()}  `)).toBe(true);
      }
      expect(isReservedBlogSlug("New")).toBe(true);
      expect(isReservedBlogSlug("EDIT")).toBe(true);
      expect(isReservedBlogSlug(" admin ")).toBe(true);
      expect(isReservedBlogSlug("Api")).toBe(true);
    });

    it("returns false for normal article slugs", () => {
      expect(isReservedBlogSlug("what-does-ppc-stand-for")).toBe(false);
      expect(isReservedBlogSlug("new-seo-trends-2026")).toBe(false);
      expect(isReservedBlogSlug("admin-dashboard-guide")).toBe(false);
      expect(isReservedBlogSlug("api-performance")).toBe(false);
    });
  });

  describe("getPublicBlogRevalidationPaths & revalidatePublicBlogPaths", () => {
    let consoleWarnSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      mockRevalidatePath.mockReset();
      consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    });

    afterEach(() => {
      consoleWarnSpy.mockRestore();
    });

    it("computes localized /blog, /blog/[slug], /blogs, /blogs/[slug], root, and /admin/blog paths", () => {
      expect(getPublicBlogRevalidationPaths("  My-Post-Slug  ")).toEqual([
        "/en/blog",
        "/en/blog/my-post-slug",
        "/en/blogs",
        "/en/blogs/my-post-slug",
        "/en",
        "/pt/blog",
        "/pt/blog/my-post-slug",
        "/pt/blogs",
        "/pt/blogs/my-post-slug",
        "/pt",
        "/admin/blog",
      ]);
    });

    it("revalidates every affected path and ignores missing static generation store errors", () => {
      revalidatePublicBlogPaths("ppc-guide");
      expect(mockRevalidatePath).toHaveBeenCalledTimes(11);
      expect(mockRevalidatePath).toHaveBeenCalledWith("/en/blog");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/en/blog/ppc-guide");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/en/blogs");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/en/blogs/ppc-guide");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/en");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/pt/blog");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/pt/blog/ppc-guide");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/pt/blogs");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/pt/blogs/ppc-guide");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/pt");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/admin/blog");

      mockRevalidatePath.mockReset();
      mockRevalidatePath.mockImplementationOnce(() => {
        throw new Error("static generation store missing");
      });
      expect(() => revalidatePublicBlogPaths("ppc-guide")).not.toThrow();
      expect(consoleWarnSpy).not.toHaveBeenCalled();

      mockRevalidatePath.mockImplementationOnce(() => {
        throw new Error("unexpected failure");
      });
      expect(() => revalidatePublicBlogPaths("ppc-guide")).not.toThrow();
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Failed to revalidate path "/en/blog"'),
        expect.any(Error)
      );
    });
  });

  describe("estimateBlogReadTimeMinutes", () => {
    it("returns 1 minute for empty, null, undefined, or whitespace-only blocks", () => {
      expect(estimateBlogReadTimeMinutes(undefined)).toBe(1);
      expect(estimateBlogReadTimeMinutes(null)).toBe(1);
      expect(estimateBlogReadTimeMinutes([])).toBe(1);
      expect(
        estimateBlogReadTimeMinutes([
          { type: "paragraph", text: "   " },
          { type: "image", src: "https://res.cloudinary.com/demo/a.png", alt: "A" },
        ])
      ).toBe(1);
    });

    it("counts words across paragraph, heading, list, quote (text + author), and image.caption at 200 wpm", () => {
      // 180 + 10 + 10 + 10 + 5 + 5 = 220 words => ceil(220 / 200) = 2 min
      const words = (count: number) => Array(count).fill("word").join(" ");
      const blocks = [
        { type: "paragraph", text: words(180) },
        { type: "heading", level: 2 as const, text: words(10) },
        { type: "list", ordered: false, items: [words(5), words(5)] },
        { type: "quote", text: words(10), author: words(5) },
        {
          type: "image",
          src: "https://res.cloudinary.com/demo/chart.png",
          alt: "Chart",
          caption: words(5),
        },
      ];
      expect(estimateBlogReadTimeMinutes(blocks)).toBe(2);
    });

    it("clamps extremely long posts to 120 minutes", () => {
      const massiveText = Array(30_000).fill("word").join(" ");
      expect(
        estimateBlogReadTimeMinutes([{ type: "paragraph", text: massiveText }])
      ).toBe(120);
    });
  });

  describe("extractBlogToc", () => {
    it("extracts level 2 and 3 headings, ignores non-headings and invalid levels, and skips blank headings", () => {
      const toc = extractBlogToc([
        { type: "paragraph", text: "Intro paragraph" },
        { type: "heading", level: 2, text: "  Core PPC Concepts  " },
        { type: "heading", level: 1 as unknown as 2, text: "Ignored H1" },
        { type: "heading", level: 3, text: "   " },
        { type: "heading", level: 3, text: "Quality Score & Bidding" },
        { type: "quote", text: "Stay focused." },
      ]);

      expect(toc).toEqual([
        { id: "core-ppc-concepts", text: "Core PPC Concepts", level: 2 },
        {
          id: "quality-score-bidding",
          text: "Quality Score & Bidding",
          level: 3,
        },
      ]);
    });

    it("assigns deterministic collision suffixes (-2, -3) for duplicate headings and handles empty/null inputs", () => {
      expect(extractBlogToc(null)).toEqual([]);
      expect(extractBlogToc(undefined)).toEqual([]);
      expect(extractBlogToc([])).toEqual([]);

      const toc = extractBlogToc([
        { type: "heading", level: 2, text: "Overview" },
        { type: "heading", level: 3, text: "Overview" },
        { type: "heading", level: 2, text: "Overview!" },
        { type: "heading", level: 2, text: "Overview-2" },
        { type: "heading", level: 2, text: "!!!" },
      ]);

      expect(toc).toEqual([
        { id: "overview", text: "Overview", level: 2 },
        { id: "overview-2", text: "Overview", level: 3 },
        { id: "overview-3", text: "Overview!", level: 2 },
        { id: "overview-2-2", text: "Overview-2", level: 2 },
        { id: "section", text: "!!!", level: 2 },
      ]);
    });
  });
});
