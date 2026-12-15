import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SEED_BLOG_POSTS,
  SEED_PAGES,
  SEED_PORTFOLIO_ITEMS,
  SEED_PRICING_PLANS,
  SEED_SERVICES,
  SEED_TESTIMONIALS,
} from "../seed-data";

const mockPrisma = vi.hoisted(() => ({
  page: {
    findUnique: vi.fn(),
  },
  service: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    findUnique: vi.fn(),
  },
  blogPost: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    findUnique: vi.fn(),
  },
  pricingPlan: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
  },
  portfolioItem: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    findUnique: vi.fn(),
  },
  testimonial: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
  },
}));

vi.mock("../db/prisma", () => ({
  prisma: mockPrisma,
}));

import {
  getValidatedBlogPostBySlug,
  getValidatedBlogPosts,
  getValidatedPageBySlug,
  getValidatedPortfolioItemBySlug,
  getValidatedPortfolioItems,
  getValidatedPricingPlans,
  getValidatedServiceBySlug,
  getValidatedServices,
  getValidatedTestimonials,
} from "./public-readers";

describe("CMS public readers (Spec 0002 AC-5)", () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  describe("getValidatedPageBySlug", () => {
    it("returns validated DB page when PUBLISHED and sections + ogImageUrl match schemas", async () => {
      const seedBlogPage = SEED_PAGES.find((p) => p.slug === "blog")!;
      mockPrisma.page.findUnique.mockResolvedValueOnce({
        slug: "blog",
        title: "DB Blog Title",
        status: "PUBLISHED",
        seoTitle: "DB SEO Title",
        seoDescription: "DB SEO Desc",
        ogImageUrl: "/seed-assets/blog/hero/hero-bg.webp",
        template: { key: "blog" },
        sections: {
          ...seedBlogPage.sections,
          hero: {
            ...(seedBlogPage.sections.hero as Record<string, unknown>),
            title: "Custom DB Blog Heading",
          },
        },
      });

      const result = await getValidatedPageBySlug("blog");
      expect(result?.title).toBe("DB Blog Title");
      expect(result?.ogImageUrl).toBe("/seed-assets/blog/hero/hero-bg.webp");
      expect((result?.sections.hero as { title: string }).title).toBe(
        "Custom DB Blog Heading"
      );
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it("returns null (404) when DB page is DRAFT or ARCHIVED without falling back", async () => {
      for (const status of ["DRAFT", "ARCHIVED"] as const) {
        mockPrisma.page.findUnique.mockResolvedValueOnce({
          slug: "about-us",
          title: "About Us",
          status,
          template: { key: "about-us" },
          sections: {},
        });

        await expect(getValidatedPageBySlug("about-us")).resolves.toBeNull();
      }
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it("rejects unsafe ogImageUrl and falls back to static page on invalid payload, missing row, or DB error", async () => {
      const seedBlogPage = SEED_PAGES.find((p) => p.slug === "blog")!;
      mockPrisma.page.findUnique.mockResolvedValueOnce({
        slug: "blog",
        title: "Unsafe OG",
        status: "PUBLISHED",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: "javascript:alert(1)",
        template: { key: "blog" },
        sections: seedBlogPage.sections,
      });
      const unsafeOgFallback = await getValidatedPageBySlug("blog");
      expect(unsafeOgFallback?.title).toBe("Blog");
      expect(unsafeOgFallback?.ogImageUrl).toBe(seedBlogPage.ogImageUrl);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Zod validation failed for Page "blog" ogImageUrl:'),
        expect.any(String)
      );

      mockPrisma.page.findUnique.mockResolvedValueOnce(null);
      const missingFallback = await getValidatedPageBySlug("home");
      expect(missingFallback?.slug).toBe("home");

      mockPrisma.page.findUnique.mockResolvedValueOnce(null);
      await expect(getValidatedPageBySlug("unknown-page")).resolves.toBeNull();

      mockPrisma.page.findUnique.mockResolvedValueOnce({
        slug: "blog",
        title: "Broken Blog",
        status: "PUBLISHED",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        template: { key: "blog" },
        sections: { hero: { title: "" } },
      });
      const zodFallback = await getValidatedPageBySlug("blog");
      expect(zodFallback?.title).toBe("Blog");
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Zod validation failed for Page "blog"')
      );

      mockPrisma.page.findUnique.mockRejectedValueOnce(
        new Error("ECONNREFUSED")
      );
      const dbErrorFallback = await getValidatedPageBySlug("pricing");
      expect(dbErrorFallback?.slug).toBe("pricing");
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('DB read failed for Page "pricing"'),
        expect.any(Error)
      );
    });
  });

  describe("getValidatedServiceBySlug", () => {
    it("returns validated DB service with MediaAsset secureUrl and returns null for DRAFT/ARCHIVED", async () => {
      const webDesign = SEED_SERVICES.find((s) => s.slug === "web-design")!;
      mockPrisma.service.findUnique.mockResolvedValueOnce({
        slug: "web-design",
        title: "DB Web Design",
        shortDescription: "DB short desc",
        status: "PUBLISHED",
        seoTitle: "DB SEO",
        seoDescription: "DB Desc",
        template: { key: "web-design" },
        heroImage: { secureUrl: "https://res.cloudinary.com/demo/hero.png" },
        sections: webDesign.sections,
      });

      const published = await getValidatedServiceBySlug("web-design");
      expect(published?.title).toBe("DB Web Design");
      expect(published?.heroImageUrl).toBe(
        "https://res.cloudinary.com/demo/hero.png"
      );

      mockPrisma.service.findUnique.mockResolvedValueOnce({
        slug: "web-design",
        status: "DRAFT",
        template: { key: "web-design" },
        heroImage: null,
        sections: webDesign.sections,
      });
      await expect(getValidatedServiceBySlug("web-design")).resolves.toBeNull();
    });

    it("falls back to static service on missing row, Zod failure, or DB error", async () => {
      mockPrisma.service.findUnique.mockResolvedValueOnce(null);
      expect((await getValidatedServiceBySlug("web-design"))?.slug).toBe(
        "web-design"
      );

      mockPrisma.service.findUnique.mockResolvedValueOnce({
        slug: "web-design",
        title: "Bad",
        shortDescription: "Bad",
        status: "PUBLISHED",
        seoTitle: null,
        seoDescription: null,
        template: { key: "web-design" },
        heroImage: null,
        sections: {},
      });
      const zodFallback = await getValidatedServiceBySlug("web-design");
      expect(zodFallback?.title).toBe("Web Design");
      expect(consoleErrorSpy).toHaveBeenCalled();

      mockPrisma.service.findUnique.mockRejectedValueOnce(new Error("DB down"));
      const errFallback = await getValidatedServiceBySlug("digital-marketing");
      expect(errFallback?.slug).toBe("digital-marketing");
    });

    it("preserves heroImageUrl as null when DB row has heroImage: null (even for canonical slugs) and validates heroImageUrl with safeAssetUrlSchema", async () => {
      const webDesign = SEED_SERVICES.find((s) => s.slug === "web-design")!;

      // Canonical service with cleared heroImageId -> heroImageUrl must stay null (not static fallback)
      mockPrisma.service.findUnique.mockResolvedValueOnce({
        slug: "web-design",
        title: "DB Web Design",
        shortDescription: "DB short desc",
        status: "PUBLISHED",
        seoTitle: null,
        seoDescription: null,
        template: { key: "web-design" },
        heroImage: null,
        sections: webDesign.sections,
      });

      const clearedHero = await getValidatedServiceBySlug("web-design");
      expect(clearedHero).not.toBeNull();
      expect(clearedHero?.heroImageUrl).toBeNull();
      expect(consoleErrorSpy).not.toHaveBeenCalled();

      // Unsafe heroImage.secureUrl -> logs error and falls back to static service
      mockPrisma.service.findUnique.mockResolvedValueOnce({
        slug: "web-design",
        title: "Unsafe Hero",
        shortDescription: "Desc",
        status: "PUBLISHED",
        seoTitle: null,
        seoDescription: null,
        template: { key: "web-design" },
        heroImage: { secureUrl: "javascript:alert(1)" },
        sections: webDesign.sections,
      });

      const unsafeHeroFallback = await getValidatedServiceBySlug("web-design");
      expect(unsafeHeroFallback?.title).toBe("Web Design");
      expect(unsafeHeroFallback?.heroImageUrl).toBe(webDesign.heroImageUrl);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Zod validation failed for Service "web-design" heroImageUrl:'
        ),
        expect.any(String)
      );
    });
  });

  describe("getValidatedServices", () => {
    it("returns PUBLISHED services ordered by sortOrder asc, createdAt asc and preserves null heroImageUrl", async () => {
      mockPrisma.service.findFirst.mockResolvedValueOnce({ id: "svc-1" });
      mockPrisma.service.findMany.mockResolvedValueOnce([
        {
          slug: "technical-seo",
          title: "Technical SEO",
          shortDescription: "Crawl & speed",
          sortOrder: 0,
          template: { key: "digital-marketing" },
          heroImage: null,
        },
        {
          slug: "web-design",
          title: "Web Design",
          shortDescription: "Custom UI/UX",
          sortOrder: 1,
          template: { key: "web-design" },
          heroImage: {
            secureUrl: "https://res.cloudinary.com/demo/web-design.png",
          },
        },
      ]);

      const services = await getValidatedServices();
      expect(mockPrisma.service.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: "PUBLISHED" },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        })
      );
      expect(services).toEqual([
        {
          slug: "technical-seo",
          title: "Technical SEO",
          shortDescription: "Crawl & speed",
          templateKey: "digital-marketing",
          sortOrder: 0,
          heroImageUrl: null,
        },
        {
          slug: "web-design",
          title: "Web Design",
          shortDescription: "Custom UI/UX",
          templateKey: "web-design",
          sortOrder: 1,
          heroImageUrl: "https://res.cloudinary.com/demo/web-design.png",
        },
      ]);
    });

    it("returns [] when DB rows exist and 0 are PUBLISHED, and falls back when DB is empty, all published fail Zod, or DB errors", async () => {
      // Seeded DB with 0 PUBLISHED rows -> []
      mockPrisma.service.findFirst.mockResolvedValueOnce({ id: "svc-1" });
      mockPrisma.service.findMany.mockResolvedValueOnce([]);
      await expect(getValidatedServices()).resolves.toEqual([]);

      // Unseeded empty table -> static fallback sorted by sortOrder
      mockPrisma.service.findFirst.mockResolvedValueOnce(null);
      const emptyFallback = await getValidatedServices();
      expect(emptyFallback).toHaveLength(SEED_SERVICES.length);
      expect(emptyFallback.map((s) => s.slug)).toEqual(
        [...SEED_SERVICES]
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((s) => s.slug)
      );

      // All published rows fail validation (unsafe heroImageUrl) -> static fallback
      mockPrisma.service.findFirst.mockResolvedValueOnce({ id: "svc-1" });
      mockPrisma.service.findMany.mockResolvedValueOnce([
        {
          slug: "bad-service",
          title: "Bad Service",
          shortDescription: "Desc",
          sortOrder: 0,
          template: { key: "web-design" },
          heroImage: { secureUrl: "#bad-anchor" },
        },
      ]);
      const invalidFallback = await getValidatedServices();
      expect(invalidFallback).toHaveLength(SEED_SERVICES.length);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Zod validation failed for Service "bad-service" heroImageUrl:'
        ),
        expect.any(String)
      );

      // DB error -> static fallback
      mockPrisma.service.findFirst.mockRejectedValueOnce(new Error("DB down"));
      const dbErrFallback = await getValidatedServices();
      expect(dbErrFallback).toHaveLength(SEED_SERVICES.length);
    });
  });

  describe("getValidatedBlogPosts & getValidatedBlogPostBySlug", () => {
    it("queries case-insensitively, exposes SEO/updatedAt fields, skips invalid coverImage URLs, returns [] when 0 published, and falls back when unseeded/all-invalid/error", async () => {
      mockPrisma.blogPost.findFirst.mockResolvedValueOnce(null);
      const staticFeatured = await getValidatedBlogPosts({ featuredOnly: true });
      expect(staticFeatured).toHaveLength(1);
      expect(staticFeatured[0].slug).toBe("what-does-ppc-stand-for");
      expect(staticFeatured[0].seoTitle).toBeNull();
      expect(staticFeatured[0].seoDescription).toBeNull();
      expect(staticFeatured[0].updatedAt).toBe(staticFeatured[0].publishedAt);

      // Case-insensitive static fallback category filter
      mockPrisma.blogPost.findFirst.mockResolvedValueOnce(null);
      const staticAi = await getValidatedBlogPosts({ category: "ai" });
      expect(staticAi.length).toBeGreaterThan(0);
      expect(staticAi.every((p) => p.category.toLowerCase() === "ai")).toBe(
        true
      );

      // DB rows exist, 0 published -> returns []
      mockPrisma.blogPost.findFirst.mockResolvedValueOnce({ id: "b1" });
      mockPrisma.blogPost.findMany.mockResolvedValueOnce([]);
      await expect(getValidatedBlogPosts()).resolves.toEqual([]);

      mockPrisma.blogPost.findFirst.mockResolvedValueOnce({ id: "b1" });
      mockPrisma.blogPost.findMany.mockResolvedValueOnce([
        {
          slug: "what-does-ppc-stand-for",
          title: "DB Post With Cleared Cover",
          excerpt: "DB Excerpt",
          content: {
            authorName: "Author",
            blocks: [{ type: "paragraph", text: "Hello" }],
          },
          category: "AI",
          tags: ["ai"],
          isFeatured: false,
          readTimeMinutes: 4,
          seoTitle: "DB SEO Title",
          seoDescription: "DB SEO Desc",
          coverImage: null,
          publishedAt: new Date("2026-01-01T00:00:00.000Z"),
          createdAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-02T00:00:00.000Z"),
        },
        {
          slug: "db-post",
          title: "DB Post",
          excerpt: "DB Excerpt",
          content: {
            authorName: "Author",
            blocks: [{ type: "paragraph", text: "Hello" }],
          },
          category: "AI",
          tags: ["ai"],
          isFeatured: false,
          readTimeMinutes: 4,
          seoTitle: null,
          seoDescription: null,
          coverImage: { secureUrl: "https://res.cloudinary.com/demo/b.webp" },
          publishedAt: new Date("2026-01-01T00:00:00.000Z"),
          createdAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-03T00:00:00.000Z"),
        },
        {
          slug: "unsafe-cover-post",
          title: "Unsafe Cover",
          excerpt: "Bad cover",
          content: {
            authorName: "Author",
            blocks: [{ type: "paragraph", text: "Hello" }],
          },
          category: "AI",
          tags: [],
          isFeatured: false,
          readTimeMinutes: 3,
          coverImage: { secureUrl: "javascript:alert(1)" },
          publishedAt: null,
          createdAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-01T00:00:00.000Z"),
        },
        {
          slug: "corrupt-post",
          title: "Corrupt",
          excerpt: "Bad",
          content: { blocks: [] },
          category: "AI",
          tags: [],
          isFeatured: false,
          readTimeMinutes: 3,
          coverImage: null,
          publishedAt: null,
          createdAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-01T00:00:00.000Z"),
        },
      ]);

      const dbPosts = await getValidatedBlogPosts({ category: "ai" });
      expect(mockPrisma.blogPost.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            status: "PUBLISHED",
            category: { equals: "ai", mode: "insensitive" },
          },
          orderBy: [
            { isFeatured: "desc" },
            { publishedAt: "desc" },
            { createdAt: "desc" },
          ],
        })
      );
      expect(dbPosts).toHaveLength(2);
      expect(dbPosts[0].slug).toBe("what-does-ppc-stand-for");
      expect(dbPosts[0].coverImageUrl).toBeNull();
      expect(dbPosts[0].seoTitle).toBe("DB SEO Title");
      expect(dbPosts[0].seoDescription).toBe("DB SEO Desc");
      expect(dbPosts[0].updatedAt).toBe("2026-01-02T00:00:00.000Z");
      expect(dbPosts[1].slug).toBe("db-post");
      expect(dbPosts[1].coverImageUrl).toBe(
        "https://res.cloudinary.com/demo/b.webp"
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Zod validation failed for BlogPost "unsafe-cover-post" coverImageUrl:'
        ),
        expect.any(String)
      );

      // All published rows fail Zod -> falls back to static filtered list
      mockPrisma.blogPost.findFirst.mockResolvedValueOnce({ id: "b1" });
      mockPrisma.blogPost.findMany.mockResolvedValueOnce([
        {
          slug: "bad-only",
          title: "Bad",
          excerpt: "Bad",
          content: { blocks: [] },
          category: "AI",
          tags: [],
          isFeatured: false,
          readTimeMinutes: 3,
          coverImage: null,
          publishedAt: null,
          createdAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-01T00:00:00.000Z"),
        },
      ]);
      const allInvalidFallback = await getValidatedBlogPosts({ category: "AI" });
      expect(allInvalidFallback.length).toBeGreaterThan(0);
      expect(allInvalidFallback.every((p) => p.category === "AI")).toBe(true);

      mockPrisma.blogPost.findFirst.mockRejectedValueOnce(new Error("timeout"));
      const errFallback = await getValidatedBlogPosts();
      expect(errFallback).toHaveLength(SEED_BLOG_POSTS.length);
    });

    it("preserves coverImageUrl as null when DB row has coverImage: null, validates coverImageUrl, exposes SEO/updatedAt, returns null for DRAFT, and falls back on error", async () => {
      mockPrisma.blogPost.findUnique.mockResolvedValueOnce({
        slug: "what-does-ppc-stand-for",
        title: "Seeded Without Cover",
        excerpt: "Ex",
        status: "PUBLISHED",
        category: "DESIGN BRANDING",
        tags: [],
        isFeatured: true,
        readTimeMinutes: 3,
        seoTitle: "PPC SEO Title",
        seoDescription: "PPC SEO Desc",
        coverImage: null,
        publishedAt: new Date("2026-01-01T00:00:00.000Z"),
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        updatedAt: new Date("2026-01-05T00:00:00.000Z"),
        content: { blocks: [{ type: "paragraph", text: "Valid" }] },
      });
      const seededNoCover = await getValidatedBlogPostBySlug(
        "what-does-ppc-stand-for"
      );
      expect(seededNoCover?.coverImageUrl).toBeNull();
      expect(seededNoCover?.seoTitle).toBe("PPC SEO Title");
      expect(seededNoCover?.seoDescription).toBe("PPC SEO Desc");
      expect(seededNoCover?.updatedAt).toBe("2026-01-05T00:00:00.000Z");

      mockPrisma.blogPost.findUnique.mockResolvedValueOnce({
        slug: "custom-admin-post",
        title: "Custom Without Cover",
        excerpt: "Ex",
        status: "PUBLISHED",
        category: "AI",
        tags: [],
        isFeatured: false,
        readTimeMinutes: 2,
        seoTitle: null,
        seoDescription: null,
        coverImage: null,
        publishedAt: new Date("2026-01-01T00:00:00.000Z"),
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        updatedAt: new Date("2026-01-01T00:00:00.000Z"),
        content: { blocks: [{ type: "paragraph", text: "Valid" }] },
      });
      const customNoCover = await getValidatedBlogPostBySlug(
        "custom-admin-post"
      );
      expect(customNoCover?.coverImageUrl).toBeNull();

      // Unsafe coverImage.secureUrl -> logs error and falls back to static post (or null for non-seeded)
      mockPrisma.blogPost.findUnique.mockResolvedValueOnce({
        slug: "what-does-ppc-stand-for",
        title: "Unsafe Cover",
        excerpt: "Ex",
        status: "PUBLISHED",
        category: "DESIGN BRANDING",
        tags: [],
        isFeatured: true,
        readTimeMinutes: 3,
        coverImage: { secureUrl: "#anchor-only" },
        publishedAt: new Date("2026-01-01T00:00:00.000Z"),
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        updatedAt: new Date("2026-01-01T00:00:00.000Z"),
        content: { blocks: [{ type: "paragraph", text: "Valid" }] },
      });
      const unsafeCoverFallback = await getValidatedBlogPostBySlug(
        "what-does-ppc-stand-for"
      );
      expect(unsafeCoverFallback?.title).toBe(SEED_BLOG_POSTS[0].title);
      expect(unsafeCoverFallback?.coverImageUrl).toBe(
        SEED_BLOG_POSTS[0].coverImageUrl
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Zod validation failed for BlogPost "what-does-ppc-stand-for" coverImageUrl:'
        ),
        expect.any(String)
      );

      mockPrisma.blogPost.findUnique.mockResolvedValueOnce({
        slug: "what-does-ppc-stand-for",
        status: "DRAFT",
        content: {},
      });
      await expect(
        getValidatedBlogPostBySlug("what-does-ppc-stand-for")
      ).resolves.toBeNull();

      mockPrisma.blogPost.findUnique.mockResolvedValueOnce({
        slug: "what-does-ppc-stand-for",
        title: "Corrupt",
        excerpt: "Ex",
        status: "PUBLISHED",
        content: { blocks: [{ type: "image", src: "javascript:alert(1)" }] },
      });
      const fallback = await getValidatedBlogPostBySlug(
        "what-does-ppc-stand-for"
      );
      expect(fallback?.title).toBe(SEED_BLOG_POSTS[0].title);
      expect(consoleErrorSpy).toHaveBeenCalled();

      mockPrisma.blogPost.findUnique.mockRejectedValueOnce(new Error("fail"));
      const errFallback = await getValidatedBlogPostBySlug(
        "what-does-ppc-stand-for"
      );
      expect(errFallback?.slug).toBe("what-does-ppc-stand-for");
    });
  });

  describe("getValidatedPricingPlans", () => {
    it("returns [] when DB has plans and all are DRAFT/ARCHIVED, and falls back when empty, all invalid, or DB throws", async () => {
      // Unseeded empty table -> fallback
      mockPrisma.pricingPlan.findFirst.mockResolvedValueOnce(null);
      expect(await getValidatedPricingPlans()).toEqual(SEED_PRICING_PLANS);

      // Seeded table with all plans DRAFT/ARCHIVED -> []
      mockPrisma.pricingPlan.findFirst.mockResolvedValueOnce({ id: "p1" });
      mockPrisma.pricingPlan.findMany.mockResolvedValueOnce([]);
      expect(await getValidatedPricingPlans()).toEqual([]);

      // Valid DB plans (including whitespace priceDisplay fallback and currency-aware formatting)
      mockPrisma.pricingPlan.findFirst.mockResolvedValueOnce({ id: "p1" });
      mockPrisma.pricingPlan.findMany.mockResolvedValueOnce([
        {
          slug: "starter",
          name: "DB Starter",
          badge: "   ",
          description: "Updated starter",
          monthlyCents: 12900,
          yearlyCents: null,
          isStartingPrice: true,
          priceDisplay: "   ",
          currency: "USD",
          billingLabel: "/month",
          features: ["Feature 1"],
          ctaLabel: "Choose",
          ctaHref: "/contact-us",
          isHighlighted: false,
          sortOrder: 0,
          status: "PUBLISHED",
        },
        {
          slug: "japan-plan",
          name: "Japan Plan",
          badge: null,
          description: "Zero-decimal currency test",
          monthlyCents: 15000,
          yearlyCents: null,
          isStartingPrice: false,
          priceDisplay: null,
          currency: "JPY",
          billingLabel: "/month",
          features: ["Feature J"],
          ctaLabel: "Choose",
          ctaHref: "/contact-us",
          isHighlighted: false,
          sortOrder: 1,
          status: "PUBLISHED",
        },
        {
          slug: "euro-plan",
          name: "Euro Plan",
          badge: null,
          description: "Fractional cents test",
          monthlyCents: 19950,
          yearlyCents: null,
          isStartingPrice: false,
          priceDisplay: null,
          currency: "EUR",
          billingLabel: "/month",
          features: ["Feature E"],
          ctaLabel: "Choose",
          ctaHref: "/contact-us",
          isHighlighted: false,
          sortOrder: 2,
          status: "PUBLISHED",
        },
      ]);

      const plans = await getValidatedPricingPlans();
      expect(mockPrisma.pricingPlan.findMany).toHaveBeenLastCalledWith({
        where: { status: "PUBLISHED" },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });
      expect(plans).toHaveLength(3);
      expect(plans[0].name).toBe("DB Starter");
      expect(plans[0].badge).toBeNull();
      expect(plans[0].priceDisplay).toBe("$129+");
      expect(plans[1].priceDisplay).toBe("¥15,000");
      expect(plans[2].priceDisplay).toBe("€199.50");

      // Published rows all fail Zod -> fallback
      mockPrisma.pricingPlan.findFirst.mockResolvedValueOnce({ id: "p1" });
      mockPrisma.pricingPlan.findMany.mockResolvedValueOnce([
        {
          slug: "Invalid Slug",
          name: "Broken",
          description: "Bad",
          monthlyCents: -5,
          currency: "usd",
          billingLabel: "/mo",
          features: [],
          ctaLabel: "Go",
          ctaHref: "javascript:alert(1)",
          status: "PUBLISHED",
        },
      ]);
      expect(await getValidatedPricingPlans()).toEqual(SEED_PRICING_PLANS);
      expect(consoleErrorSpy).toHaveBeenCalled();

      mockPrisma.pricingPlan.findFirst.mockRejectedValueOnce(new Error("down"));
      expect(await getValidatedPricingPlans()).toEqual(SEED_PRICING_PLANS);
    });
  });

  describe("getValidatedPortfolioItems & getValidatedPortfolioItemBySlug", () => {
    it("validates projectUrl, caseStudy, thumbnailUrl, and gallery media URLs, preserves null thumbnailUrl, matches categories case-insensitively, orders deterministically, and handles DRAFT/errors", async () => {
      // Unseeded DB with featuredOnly
      mockPrisma.portfolioItem.findFirst.mockResolvedValueOnce(null);
      const staticFeatured = await getValidatedPortfolioItems({
        featuredOnly: true,
      });
      expect(staticFeatured).toHaveLength(4);

      // Unseeded DB with case-insensitive category filter
      mockPrisma.portfolioItem.findFirst.mockResolvedValueOnce(null);
      const staticWebDev = await getValidatedPortfolioItems({
        category: "web development",
      });
      expect(staticWebDev.length).toBeGreaterThan(0);
      expect(
        staticWebDev.every(
          (item) => item.category.toLowerCase() === "web development"
        )
      ).toBe(true);

      // DB rows exist, 0 published/matching -> returns []
      mockPrisma.portfolioItem.findFirst.mockResolvedValueOnce({ id: "pi1" });
      mockPrisma.portfolioItem.findMany.mockResolvedValueOnce([]);
      await expect(getValidatedPortfolioItems()).resolves.toEqual([]);

      mockPrisma.portfolioItem.findFirst.mockResolvedValueOnce({ id: "pi1" });
      mockPrisma.portfolioItem.findMany.mockResolvedValueOnce([
        {
          slug: "finance-management-app",
          title: "DB Project With Cleared Thumb",
          clientName: "Client",
          category: "Web Development",
          summary: "Summary",
          challenge: "Challenge",
          solution: "Solution",
          projectUrl: "https://example.com",
          caseStudy: {
            deliverables: ["UI"],
            metrics: [],
            gallery: [],
          },
          tags: ["Featured"],
          isFeatured: true,
          sortOrder: 0,
          thumbnailId: null,
          thumbnail: null,
          gallery: [
            {
              sortOrder: 0,
              altText: "Slide 1",
              caption: "Cap 1",
              mediaAsset: {
                secureUrl: "https://res.cloudinary.com/demo/g1.webp",
              },
            },
          ],
        },
        {
          slug: "unsafe-thumb-project",
          title: "Unsafe Thumb",
          clientName: "Client",
          category: "Web Development",
          summary: "Summary",
          challenge: "Challenge",
          solution: "Solution",
          projectUrl: null,
          caseStudy: null,
          tags: [],
          isFeatured: false,
          sortOrder: 1,
          thumbnailId: "t1",
          thumbnail: { secureUrl: "javascript:alert(1)" },
          gallery: [],
        },
        {
          slug: "unsafe-gallery-project",
          title: "Unsafe Gallery",
          clientName: "Client",
          category: "Web Development",
          summary: "Summary",
          challenge: "Challenge",
          solution: "Solution",
          projectUrl: null,
          caseStudy: null,
          tags: [],
          isFeatured: false,
          sortOrder: 2,
          thumbnailId: null,
          thumbnail: null,
          gallery: [
            {
              sortOrder: 0,
              altText: "Bad slide",
              caption: null,
              mediaAsset: { secureUrl: "#anchor-only" },
            },
          ],
        },
        {
          slug: "unsafe-project",
          title: "Unsafe",
          clientName: "Client",
          category: "Web Development",
          summary: "Summary",
          challenge: "Challenge",
          solution: "Solution",
          projectUrl: "javascript:alert(1)",
          caseStudy: null,
          tags: [],
          isFeatured: false,
          sortOrder: 3,
          thumbnailId: null,
          thumbnail: null,
          gallery: [],
        },
      ]);

      const items = await getValidatedPortfolioItems({
        category: "web development",
      });
      expect(mockPrisma.portfolioItem.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            status: "PUBLISHED",
            category: { equals: "web development", mode: "insensitive" },
          },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        })
      );
      expect(items).toHaveLength(1);
      expect(items[0].slug).toBe("finance-management-app");
      expect(items[0].thumbnailUrl).toBeNull();
      expect(items[0].media).toEqual([
        {
          url: "https://res.cloudinary.com/demo/g1.webp",
          altText: "Slide 1",
          caption: "Cap 1",
          sortOrder: 0,
        },
      ]);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Zod validation failed for PortfolioItem "unsafe-thumb-project" thumbnailUrl:'
        ),
        expect.any(String)
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Zod validation failed for PortfolioItem "unsafe-gallery-project" gallery mediaUrl:'
        ),
        expect.any(String)
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Zod validation failed for PortfolioItem "unsafe-project"'),
        expect.any(String)
      );

      // All published portfolio rows fail Zod -> fallback to static filtered list
      mockPrisma.portfolioItem.findFirst.mockResolvedValueOnce({ id: "pi1" });
      mockPrisma.portfolioItem.findMany.mockResolvedValueOnce([
        {
          slug: "bad-only",
          title: "Bad",
          clientName: "Client",
          category: "Web Development",
          summary: "Summary",
          challenge: "Challenge",
          solution: "Solution",
          projectUrl: "javascript:alert(1)",
          caseStudy: null,
          tags: [],
          isFeatured: true,
          sortOrder: 0,
          thumbnailId: null,
          thumbnail: null,
          gallery: [],
        },
      ]);
      const allInvalidPortfolioFallback = await getValidatedPortfolioItems({
        featuredOnly: true,
      });
      expect(allInvalidPortfolioFallback).toHaveLength(4);

      mockPrisma.portfolioItem.findUnique.mockResolvedValueOnce({
        slug: "finance-management-app",
        status: "ARCHIVED",
        gallery: [],
      });
      await expect(
        getValidatedPortfolioItemBySlug("finance-management-app")
      ).resolves.toBeNull();

      // Seeded item with null thumbnail preserves thumbnailUrl: null (no static thumbnail fallback)
      mockPrisma.portfolioItem.findUnique.mockResolvedValueOnce({
        slug: "finance-management-app",
        title: "Finance Management App",
        clientName: "Mark J.",
        category: "Web Development",
        summary: "Summary",
        challenge: "Challenge",
        solution: "Solution",
        projectUrl: "https://example.com",
        caseStudy: null,
        tags: [],
        isFeatured: false,
        sortOrder: 0,
        status: "PUBLISHED",
        thumbnailId: null,
        thumbnail: null,
        gallery: [],
      });
      const clearedThumbItem = await getValidatedPortfolioItemBySlug(
        "finance-management-app"
      );
      expect(clearedThumbItem?.thumbnailUrl).toBeNull();

      // Invalid thumbnail.secureUrl on single item logs and falls back to static item
      mockPrisma.portfolioItem.findUnique.mockResolvedValueOnce({
        slug: "finance-management-app",
        title: "Finance Management App",
        clientName: "Mark J.",
        category: "Web Development",
        summary: "Summary",
        challenge: "Challenge",
        solution: "Solution",
        projectUrl: null,
        status: "PUBLISHED",
        caseStudy: null,
        tags: [],
        isFeatured: false,
        sortOrder: 0,
        thumbnailId: "t1",
        thumbnail: { secureUrl: "javascript:alert(1)" },
        gallery: [],
      });
      const unsafeThumbFallback = await getValidatedPortfolioItemBySlug(
        "finance-management-app"
      );
      expect(unsafeThumbFallback?.thumbnailUrl).toBe(
        SEED_PORTFOLIO_ITEMS.find((i) => i.slug === "finance-management-app")
          ?.thumbnailUrl
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Zod validation failed for PortfolioItem "finance-management-app" thumbnailUrl:'
        ),
        expect.any(String)
      );

      // Invalid PortfolioMedia.mediaAsset.secureUrl on single item logs and falls back to static item
      mockPrisma.portfolioItem.findUnique.mockResolvedValueOnce({
        slug: "finance-management-app",
        title: "Finance Management App",
        clientName: "Mark J.",
        category: "Web Development",
        summary: "Summary",
        challenge: "Challenge",
        solution: "Solution",
        projectUrl: null,
        status: "PUBLISHED",
        caseStudy: null,
        tags: [],
        isFeatured: false,
        sortOrder: 0,
        thumbnailId: null,
        thumbnail: null,
        gallery: [
          {
            sortOrder: 0,
            altText: "Bad",
            caption: null,
            mediaAsset: { secureUrl: "#bad-anchor" },
          },
        ],
      });
      const unsafeMediaFallback = await getValidatedPortfolioItemBySlug(
        "finance-management-app"
      );
      expect(unsafeMediaFallback?.media).toHaveLength(5);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Zod validation failed for PortfolioItem "finance-management-app" gallery mediaUrl:'
        ),
        expect.any(String)
      );

      // Invalid caseStudy on single item logs and falls back to static item
      mockPrisma.portfolioItem.findUnique.mockResolvedValueOnce({
        slug: "finance-management-app",
        title: "Finance Management App",
        clientName: "Mark J.",
        category: "Web Development",
        summary: "Summary",
        challenge: "Challenge",
        solution: "Solution",
        projectUrl: null,
        status: "PUBLISHED",
        caseStudy: { gallery: [{ src: "javascript:alert(1)" }] },
        tags: [],
        isFeatured: false,
        sortOrder: 0,
        thumbnailId: null,
        thumbnail: null,
        gallery: [],
      });
      const fallback = await getValidatedPortfolioItemBySlug(
        "finance-management-app"
      );
      expect(fallback?.slug).toBe("finance-management-app");
      expect(fallback?.media).toHaveLength(5);
      expect(consoleErrorSpy).toHaveBeenCalled();

      // Unsafe projectUrl on single item logs and falls back to static item
      mockPrisma.portfolioItem.findUnique.mockResolvedValueOnce({
        slug: "finance-management-app",
        title: "Finance Management App",
        clientName: "Mark J.",
        category: "Web Development",
        summary: "Summary",
        challenge: "Challenge",
        solution: "Solution",
        projectUrl: "javascript:alert(1)",
        status: "PUBLISHED",
        caseStudy: null,
        tags: [],
        isFeatured: false,
        sortOrder: 0,
        thumbnailId: null,
        thumbnail: null,
        gallery: [],
      });
      const unsafeUrlFallback = await getValidatedPortfolioItemBySlug(
        "finance-management-app"
      );
      expect(unsafeUrlFallback?.projectUrl).toBe("http://www.bigbank.com/");

      mockPrisma.portfolioItem.findFirst.mockRejectedValueOnce(new Error("fail"));
      expect(await getValidatedPortfolioItems()).toHaveLength(
        SEED_PORTFOLIO_ITEMS.length
      );
    });
  });

  describe("getValidatedTestimonials", () => {
    it("preserves GOOGLE source, orders deterministically, matches categories case-insensitively, returns [] when 0 approved, rejects #anchor avatars, and falls back when empty, all invalid, or DB throws", async () => {
      // Unseeded DB with case-insensitive category filter
      mockPrisma.testimonial.findFirst.mockResolvedValueOnce(null);
      const staticWebDev = await getValidatedTestimonials({
        category: "web development",
      });
      expect(staticWebDev.length).toBeGreaterThan(0);
      expect(
        staticWebDev.every(
          (t) => t.category.toLowerCase() === "web development"
        )
      ).toBe(true);

      // Seeded DB with 0 APPROVED / matching rows -> returns []
      mockPrisma.testimonial.findFirst.mockResolvedValueOnce({ id: "t1" });
      mockPrisma.testimonial.findMany.mockResolvedValueOnce([]);
      await expect(getValidatedTestimonials()).resolves.toEqual([]);

      mockPrisma.testimonial.findFirst.mockResolvedValueOnce({ id: "t1" });
      mockPrisma.testimonial.findMany.mockResolvedValueOnce([
        {
          id: "t1",
          externalId: "google-place-123",
          source: "GOOGLE",
          category: "Web Development",
          authorName: "Taylor",
          authorRole: "CTO",
          companyName: "Acme",
          authorAvatarUrl: "/seed-assets/reviews/testimonials/reviewer-1.png",
          rating: 4.5,
          quote: "Solid delivery.",
          status: "APPROVED",
          isFeatured: true,
          sortOrder: 0,
        },
        {
          id: "t-anchor",
          externalId: "ext-anchor",
          source: "MANUAL",
          category: "Web Development",
          authorName: "Anchor Avatar",
          authorRole: null,
          companyName: null,
          authorAvatarUrl: "#anchor-only",
          rating: 5,
          quote: "Should fail avatar validation.",
          status: "APPROVED",
          isFeatured: false,
          sortOrder: 1,
        },
        {
          id: "t2",
          externalId: "ext-2",
          source: "MANUAL",
          category: "UnknownCategory",
          authorName: "Bad",
          rating: 9,
          quote: "Invalid",
          status: "APPROVED",
          isFeatured: false,
          sortOrder: 2,
        },
      ]);

      const reviews = await getValidatedTestimonials({
        category: "web development",
      });
      expect(mockPrisma.testimonial.findMany).toHaveBeenLastCalledWith({
        where: {
          status: "APPROVED",
          category: { equals: "web development", mode: "insensitive" },
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });
      expect(reviews).toHaveLength(1);
      expect(reviews[0].source).toBe("GOOGLE");
      expect(reviews[0].rating).toBe(4.5);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Zod validation failed for Testimonial "t-anchor"'),
        expect.any(String)
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Zod validation failed for Testimonial "t2"'),
        expect.any(String)
      );

      // All approved rows fail Zod -> falls back to static filtered list
      mockPrisma.testimonial.findFirst.mockResolvedValueOnce({ id: "t2" });
      mockPrisma.testimonial.findMany.mockResolvedValueOnce([
        {
          id: "t2",
          source: "MANUAL",
          category: "InvalidCat",
          authorName: "Bad",
          rating: 5,
          quote: "Invalid",
          status: "APPROVED",
          isFeatured: false,
          sortOrder: 0,
        },
      ]);
      const allInvalidFallback = await getValidatedTestimonials({
        category: "Web Development",
      });
      expect(allInvalidFallback.length).toBeGreaterThan(0);
      expect(
        allInvalidFallback.every((t) => t.category === "Web Development")
      ).toBe(true);

      mockPrisma.testimonial.findFirst.mockRejectedValueOnce(new Error("db err"));
      expect(await getValidatedTestimonials()).toEqual(SEED_TESTIMONIALS);
    });
  });
});
