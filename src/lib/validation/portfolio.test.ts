import { describe, expect, it } from "vitest";
import {
  buildDerivedCaseStudyGallery,
  DEFAULT_PORTFOLIO_PAGE_SIZE,
  formatPortfolioZodError,
  MAX_PORTFOLIO_PAGE_SIZE,
  normalizeStoredCaseStudy,
  portfolioItemCreateSchema,
  portfolioItemUpdateSchema,
  portfolioQuerySchema,
  portfolioReorderSchema,
  toPortfolioItemDetailDto,
  toPortfolioItemSummaryDto,
} from "./portfolio";

const VALID_CREATE_INPUT = {
  title: "  Finance Management App  ",
  slug: "  Finance-Management-App  ",
  clientName: "  BigBank  ",
  category: "  UI/UX Design  ",
  summary: "  Redesigned consumer banking & portfolio tracking experience.  ",
  challenge: "  Legacy app had high drop-off during onboarding.  ",
  solution: "  Streamlined KYC and unified real-time dashboard.  ",
};

describe("portfolio validation schemas & helpers (Spec 0009 AC-1..AC-4)", () => {
  describe("portfolioQuerySchema", () => {
    it("applies pagination defaults and normalizes empty query filters to undefined", () => {
      expect(portfolioQuerySchema.parse({})).toEqual({
        q: undefined,
        status: undefined,
        category: undefined,
        featured: undefined,
        page: 1,
        pageSize: DEFAULT_PORTFOLIO_PAGE_SIZE,
      });

      expect(
        portfolioQuerySchema.parse({
          q: "   ",
          category: "   ",
          featured: "   ",
        })
      ).toEqual({
        q: undefined,
        status: undefined,
        category: undefined,
        featured: undefined,
        page: 1,
        pageSize: DEFAULT_PORTFOLIO_PAGE_SIZE,
      });
    });

    it("parses valid q, status, category, featured ('true'/'false'/boolean), and coerced page/pageSize bounds", () => {
      expect(
        portfolioQuerySchema.parse({
          q: "  fintech  ",
          status: "PUBLISHED",
          category: "  UI/UX Design  ",
          featured: "TRUE",
          page: "2",
          pageSize: String(MAX_PORTFOLIO_PAGE_SIZE),
        })
      ).toEqual({
        q: "fintech",
        status: "PUBLISHED",
        category: "UI/UX Design",
        featured: true,
        page: 2,
        pageSize: MAX_PORTFOLIO_PAGE_SIZE,
      });

      expect(
        portfolioQuerySchema.parse({ featured: "false" }).featured
      ).toBe(false);
      expect(portfolioQuerySchema.parse({ featured: true }).featured).toBe(true);
    });

    it("rejects invalid status, invalid featured string, overly long q/category, and out-of-bounds page/pageSize", () => {
      expect(
        portfolioQuerySchema.safeParse({ status: "INVALID" }).success
      ).toBe(false);
      expect(
        portfolioQuerySchema.safeParse({ featured: "maybe" }).success
      ).toBe(false);
      expect(
        portfolioQuerySchema.safeParse({ q: "a".repeat(121) }).success
      ).toBe(false);
      expect(
        portfolioQuerySchema.safeParse({ category: "c".repeat(101) }).success
      ).toBe(false);
      expect(portfolioQuerySchema.safeParse({ page: 0 }).success).toBe(false);
      expect(portfolioQuerySchema.safeParse({ page: -1 }).success).toBe(false);
      expect(portfolioQuerySchema.safeParse({ page: 1.5 }).success).toBe(false);
      expect(portfolioQuerySchema.safeParse({ pageSize: 0 }).success).toBe(
        false
      );
      expect(
        portfolioQuerySchema.safeParse({
          pageSize: MAX_PORTFOLIO_PAGE_SIZE + 1,
        }).success
      ).toBe(false);
    });
  });

  describe("portfolioItemCreateSchema", () => {
    it("applies defaults, normalizes slug, deduplicates trimmed tags, converts '' -> null/undefined, and strips client-supplied caseStudy.gallery", () => {
      const parsed = portfolioItemCreateSchema.parse({
        ...VALID_CREATE_INPUT,
        projectUrl: "   ",
        thumbnailId: "",
        tags: ["  Fintech ", "Mobile", "Fintech", " Mobile "],
        caseStudy: {
          role: "   ",
          timeline: "",
          overview: "  ",
          deliverables: ["  Design System  "],
          metrics: [{ label: "  NPS ", value: " 74 " }],
          gallery: [
            {
              src: "https://evil.example.com/injected.png",
              alt: "Injected",
            },
          ],
        },
        gallery: [
          {
            mediaAssetId: "  asset-1  ",
            altText: "   ",
            caption: "",
          },
          {
            mediaAssetId: "asset-2",
            altText: "  Screen 2  ",
            caption: "  Flow details  ",
          },
        ],
      });

      expect(parsed).toEqual({
        title: "Finance Management App",
        slug: "finance-management-app",
        clientName: "BigBank",
        category: "UI/UX Design",
        summary: "Redesigned consumer banking & portfolio tracking experience.",
        challenge: "Legacy app had high drop-off during onboarding.",
        solution: "Streamlined KYC and unified real-time dashboard.",
        projectUrl: null,
        tags: ["Fintech", "Mobile"],
        isFeatured: false,
        status: "DRAFT",
        thumbnailId: null,
        caseStudy: {
          role: undefined,
          timeline: undefined,
          overview: undefined,
          deliverables: ["Design System"],
          metrics: [{ label: "NPS", value: "74" }],
        },
        gallery: [
          {
            mediaAssetId: "asset-1",
            altText: null,
            caption: null,
          },
          {
            mediaAssetId: "asset-2",
            altText: "Screen 2",
            caption: "Flow details",
          },
        ],
      });

      expect(parsed.caseStudy).not.toHaveProperty("gallery");
      expect(parsed).not.toHaveProperty("sortOrder");
    });

    it("validates projectUrl with safeHttpUrlSchema, rejecting javascript:, ftp:, data:, and relative paths", () => {
      expect(
        portfolioItemCreateSchema.safeParse({
          ...VALID_CREATE_INPUT,
          projectUrl: "https://bigbank.example.com/app",
        }).success
      ).toBe(true);
      expect(
        portfolioItemCreateSchema.safeParse({
          ...VALID_CREATE_INPUT,
          projectUrl: "http://bigbank.example.com",
        }).success
      ).toBe(true);

      for (const unsafeUrl of [
        "javascript:alert(1)",
        "ftp://files.example.com/app",
        "data:text/html,<script>alert(1)</script>",
        "vbscript:msgbox(1)",
        "/relative/path",
        "//evil.com",
      ]) {
        expect(
          portfolioItemCreateSchema.safeParse({
            ...VALID_CREATE_INPUT,
            projectUrl: unsafeUrl,
          }).success
        ).toBe(false);
      }
    });

    it("enforces .strict() on create, validates tag limits, and allows nullable caseStudy", () => {
      expect(
        portfolioItemCreateSchema.safeParse({
          ...VALID_CREATE_INPUT,
          extraField: "unexpected",
        }).success
      ).toBe(false);

      expect(
        portfolioItemCreateSchema.safeParse({
          ...VALID_CREATE_INPUT,
          tags: Array.from({ length: 21 }, (_, i) => `tag-${i}`),
        }).success
      ).toBe(false);

      expect(
        portfolioItemCreateSchema.safeParse({
          ...VALID_CREATE_INPUT,
          tags: [""],
        }).success
      ).toBe(false);

      const withNullCaseStudy = portfolioItemCreateSchema.parse({
        ...VALID_CREATE_INPUT,
        caseStudy: null,
      });
      expect(withNullCaseStudy.caseStudy).toBeNull();
    });
  });

  describe("portfolioItemUpdateSchema", () => {
    it("is .strict(), omits top-level defaults on partial updates, normalizes '' -> null/undefined, and strips caseStudy.gallery", () => {
      const partial = portfolioItemUpdateSchema.parse({
        title: "  Updated Title  ",
        slug: "  UPDATED-SLUG ",
        projectUrl: "",
        thumbnailId: "   ",
        tags: ["Fintech", "Fintech", "SaaS"],
        caseStudy: {
          role: "  Lead Designer  ",
          timeline: "",
          overview: null,
          gallery: [{ src: "https://evil.com/x.png", alt: "x" }],
        },
        gallery: [
          {
            mediaAssetId: "asset-9",
            altText: "",
            caption: "  Caption  ",
          },
        ],
      });

      expect(partial).toEqual({
        title: "Updated Title",
        slug: "updated-slug",
        projectUrl: null,
        thumbnailId: null,
        tags: ["Fintech", "SaaS"],
        caseStudy: {
          role: "Lead Designer",
          timeline: undefined,
          overview: undefined,
          deliverables: [],
          metrics: [],
        },
        gallery: [
          {
            mediaAssetId: "asset-9",
            altText: null,
            caption: "Caption",
          },
        ],
      });

      expect(partial).not.toHaveProperty("status");
      expect(partial).not.toHaveProperty("isFeatured");
      expect(partial).not.toHaveProperty("sortOrder");
      expect(partial).not.toHaveProperty("clientName");
      expect(partial.caseStudy).not.toHaveProperty("gallery");
    });

    it("accepts empty partial object without adding defaults, and rejects unknown keys or unsafe projectUrl", () => {
      expect(portfolioItemUpdateSchema.parse({})).toEqual({});

      expect(
        portfolioItemUpdateSchema.safeParse({ unknownKey: "value" }).success
      ).toBe(false);
      expect(
        portfolioItemUpdateSchema.safeParse({ projectUrl: "javascript:void(0)" })
          .success
      ).toBe(false);
      expect(
        portfolioItemUpdateSchema.safeParse({ projectUrl: "ftp://example.com" })
          .success
      ).toBe(false);
      expect(
        portfolioItemUpdateSchema.safeParse({ sortOrder: -1 }).success
      ).toBe(false);
    });
  });

  describe("portfolioReorderSchema", () => {
    it("accepts a unique non-empty orderedIds array and trims IDs", () => {
      expect(
        portfolioReorderSchema.parse({
          orderedIds: ["  item-1  ", "item-2", "item-3"],
        })
      ).toEqual({
        orderedIds: ["item-1", "item-2", "item-3"],
      });
    });

    it("rejects empty arrays, blank IDs, duplicate IDs, and unknown keys", () => {
      expect(portfolioReorderSchema.safeParse({ orderedIds: [] }).success).toBe(
        false
      );
      expect(
        portfolioReorderSchema.safeParse({ orderedIds: ["item-1", "   "] })
          .success
      ).toBe(false);
      expect(
        portfolioReorderSchema.safeParse({
          orderedIds: ["item-1", "item-2", "item-1"],
        }).success
      ).toBe(false);
      expect(
        portfolioReorderSchema.safeParse({
          orderedIds: ["item-1"],
          extra: true,
        }).success
      ).toBe(false);
    });
  });

  describe("buildDerivedCaseStudyGallery, normalizeStoredCaseStudy, formatPortfolioZodError & DTOs", () => {
    it("buildDerivedCaseStudyGallery validates secureUrl with safeAssetUrlSchema and normalizes alt/caption", () => {
      const derived = buildDerivedCaseStudyGallery([
        {
          secureUrl: " https://res.cloudinary.com/demo/image/upload/a.png ",
          altText: "  Hero shot  ",
          caption: "  Main view  ",
        },
        {
          secureUrl: "/images/local-case-study.png",
          altText: null,
          caption: "   ",
        },
        {
          secureUrl: "javascript:alert(1)",
          altText: "Unsafe",
        },
        {
          secureUrl: "#anchor-not-allowed",
          altText: "Anchor",
        },
      ]);

      expect(derived).toEqual([
        {
          src: "https://res.cloudinary.com/demo/image/upload/a.png",
          alt: "Hero shot",
          caption: "Main view",
        },
        {
          src: "/images/local-case-study.png",
          alt: "",
        },
      ]);
    });

    it("normalizeStoredCaseStudy returns null when raw is null/invalid and derivedGallery is empty, or synthesizes shell when derivedGallery is non-empty", () => {
      expect(normalizeStoredCaseStudy(null, [])).toBeNull();
      expect(normalizeStoredCaseStudy("bad-string", [])).toBeNull();
      expect(normalizeStoredCaseStudy([], [])).toBeNull();

      const gallery = [
        { src: "https://res.cloudinary.com/demo/a.png", alt: "Screen 1" },
      ];
      expect(normalizeStoredCaseStudy(null, gallery)).toEqual({
        deliverables: [],
        metrics: [],
        gallery,
      });

      expect(
        normalizeStoredCaseStudy(
          {
            role: "  Product Design  ",
            timeline: "   ",
            overview: "  Full redesign  ",
            deliverables: [" Design System ", "", 123],
            metrics: [
              { label: "  ROI ", value: " 3x " },
              { label: "", value: "100%" },
              "invalid",
            ],
            gallery: [{ src: "https://stale.example.com/old.png", alt: "Old" }],
          },
          gallery
        )
      ).toEqual({
        role: "Product Design",
        overview: "Full redesign",
        deliverables: ["Design System"],
        metrics: [{ label: "ROI", value: "3x" }],
        gallery,
      });
    });

    it("formatPortfolioZodError formats path-scoped and root-level issues cleanly", () => {
      const result = portfolioItemUpdateSchema.safeParse({
        projectUrl: "ftp://bad.example.com",
        unknownField: 123,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const formatted = formatPortfolioZodError(result.error);
        expect(formatted).toContain("projectUrl:");
        expect(formatted).toContain("Unrecognized key");
      }
    });

    it("maps summary and detail Prisma records to serialized DTOs with sorted gallery and derived caseStudy.gallery", () => {
      const createdAt = new Date("2026-12-08T00:00:00.000Z");
      const updatedAt = new Date("2026-12-08T02:00:00.000Z");

      const summaryDto = toPortfolioItemSummaryDto({
        id: "item-1",
        slug: "finance-app",
        title: "Finance App",
        clientName: "BigBank",
        category: "Fintech",
        summary: "Summary",
        challenge: "Challenge",
        solution: "Solution",
        projectUrl: null,
        tags: ["Fintech"],
        isFeatured: true,
        sortOrder: 0,
        status: "PUBLISHED",
        thumbnailId: null,
        thumbnail: null,
        _count: { gallery: 2 },
        createdAt,
        updatedAt,
      });

      expect(summaryDto.galleryCount).toBe(2);
      expect(summaryDto.createdAt).toBe("2026-12-08T00:00:00.000Z");
      expect(summaryDto.updatedAt).toBe("2026-12-08T02:00:00.000Z");

      const detailDto = toPortfolioItemDetailDto({
        id: "item-1",
        slug: "finance-app",
        title: "Finance App",
        clientName: "BigBank",
        category: "Fintech",
        summary: "Summary",
        challenge: "Challenge",
        solution: "Solution",
        projectUrl: "https://bigbank.example.com",
        tags: ["Fintech"],
        isFeatured: true,
        sortOrder: 0,
        status: "PUBLISHED",
        thumbnailId: null,
        thumbnail: null,
        caseStudy: null,
        gallery: [
          {
            id: "pm-2",
            sortOrder: 1,
            altText: "Second",
            caption: null,
            mediaAssetId: "asset-2",
            mediaAsset: {
              id: "asset-2",
              secureUrl: "https://res.cloudinary.com/demo/2.png",
              altText: null,
              filename: "2.png",
              mimeType: "image/png",
              width: 1200,
              height: 800,
            },
          },
          {
            id: "pm-1",
            sortOrder: 0,
            altText: "First",
            caption: "Hero",
            mediaAssetId: "asset-1",
            mediaAsset: {
              id: "asset-1",
              secureUrl: "https://res.cloudinary.com/demo/1.png",
              altText: null,
              filename: "1.png",
              mimeType: "image/png",
              width: 1200,
              height: 800,
            },
          },
        ],
        createdAt,
        updatedAt,
      });

      expect(detailDto.gallery.map((g) => g.id)).toEqual(["pm-1", "pm-2"]);
      expect(detailDto.galleryCount).toBe(2);
      expect(detailDto.caseStudy).toEqual({
        deliverables: [],
        metrics: [],
        gallery: [
          {
            src: "https://res.cloudinary.com/demo/1.png",
            alt: "First",
            caption: "Hero",
          },
          {
            src: "https://res.cloudinary.com/demo/2.png",
            alt: "Second",
          },
        ],
      });
    });
  });
});
