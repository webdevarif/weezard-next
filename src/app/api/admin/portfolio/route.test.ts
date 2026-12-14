import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const {
  mockRequireAdminApi,
  mockPortfolioCount,
  mockPortfolioFindMany,
  mockPortfolioFindUnique,
  mockPortfolioAggregate,
  mockMediaAssetFindMany,
  mockTransaction,
  mockTxPortfolioCreate,
  mockTxPortfolioMediaCreateMany,
  mockTxPortfolioFindUniqueOrThrow,
  mockRevalidatePublicPortfolioPaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockPortfolioCount: vi.fn(),
  mockPortfolioFindMany: vi.fn(),
  mockPortfolioFindUnique: vi.fn(),
  mockPortfolioAggregate: vi.fn(),
  mockMediaAssetFindMany: vi.fn(),
  mockTransaction: vi.fn(),
  mockTxPortfolioCreate: vi.fn(),
  mockTxPortfolioMediaCreateMany: vi.fn(),
  mockTxPortfolioFindUniqueOrThrow: vi.fn(),
  mockRevalidatePublicPortfolioPaths: vi.fn(),
}));

vi.mock("@/lib/auth/session", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/session")>();
  return {
    ...actual,
    requireAdminApi: mockRequireAdminApi,
  };
});

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    portfolioItem: {
      count: mockPortfolioCount,
      findMany: mockPortfolioFindMany,
      findUnique: mockPortfolioFindUnique,
      aggregate: mockPortfolioAggregate,
    },
    mediaAsset: {
      findMany: mockMediaAssetFindMany,
    },
    $transaction: mockTransaction,
  },
}));

vi.mock("@/lib/cms/portfolio-revalidate", () => ({
  revalidatePublicPortfolioPaths: mockRevalidatePublicPortfolioPaths,
}));

import { GET, POST } from "./route";

const VALID_PORTFOLIO_BODY = {
  title: "Finance Management App",
  slug: "finance-management-app",
  clientName: "BigBank",
  category: "UI/UX Design",
  summary: "Redesigned consumer banking & portfolio tracking experience.",
  challenge: "Legacy app had high onboarding drop-off.",
  solution: "Streamlined KYC and built a unified dashboard.",
  projectUrl: "https://bigbank.example.com",
  tags: ["Fintech", "Mobile"],
  isFeatured: true,
  status: "PUBLISHED",
};

function makeMediaAsset(id: string, url: string) {
  return {
    id,
    secureUrl: url,
    altText: null,
    filename: `${id}.png`,
    mimeType: "image/png",
    width: 1440,
    height: 900,
  };
}

describe("/api/admin/portfolio (Spec 0009 AC-1, AC-3, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTransaction.mockImplementation(
      async (callback: (tx: unknown) => Promise<unknown>) =>
        callback({
          portfolioItem: {
            create: mockTxPortfolioCreate,
            findUniqueOrThrow: mockTxPortfolioFindUniqueOrThrow,
          },
          portfolioMedia: {
            createMany: mockTxPortfolioMediaCreateMany,
          },
        })
    );
  });

  describe("GET /api/admin/portfolio", () => {
    it("returns 401 JSON when unauthenticated", async () => {
      mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());

      const res = await GET(
        new NextRequest("http://localhost/api/admin/portfolio")
      );
      expect(res.status).toBe(401);
      await expect(res.json()).resolves.toMatchObject({
        error: expect.any(String),
      });
    });

    it("returns 422 on invalid query parameters", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });

      const res = await GET(
        new NextRequest(
          "http://localhost/api/admin/portfolio?status=INVALID&featured=maybe&page=0&pageSize=999"
        )
      );
      expect(res.status).toBe(422);
      expect(mockPortfolioCount).not.toHaveBeenCalled();
      expect(mockPortfolioFindMany).not.toHaveBeenCalled();
    });

    it("filters by q, status, category, and featured, omits caseStudy JSONB via select, returns sorted distinct categories and allOrderedIds", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockPortfolioCount.mockResolvedValueOnce(1);
      mockPortfolioFindMany
        .mockResolvedValueOnce([
          {
            id: "item-1",
            slug: "finance-management-app",
            title: "Finance Management App",
            clientName: "BigBank",
            category: "UI/UX Design",
            summary: "Summary",
            challenge: "Challenge",
            solution: "Solution",
            projectUrl: "https://bigbank.example.com",
            tags: ["Fintech"],
            isFeatured: true,
            sortOrder: 0,
            status: "PUBLISHED",
            thumbnailId: "thumb-1",
            thumbnail: makeMediaAsset(
              "thumb-1",
              "https://res.cloudinary.com/demo/thumb.png"
            ),
            _count: { gallery: 3 },
            createdAt: new Date("2026-12-08T00:00:00.000Z"),
            updatedAt: new Date("2026-12-08T01:00:00.000Z"),
          },
        ])
        .mockResolvedValueOnce([
          { category: "Web Development" },
          { category: "  UI/UX Design  " },
          { category: "UI/UX Design" },
          { category: "   " },
        ])
        .mockResolvedValueOnce([{ id: "item-1" }, { id: "item-2" }]);

      const res = await GET(
        new NextRequest(
          "http://localhost/api/admin/portfolio?q=finance&status=PUBLISHED&category=UI%2FUX%20Design&featured=true&page=2&pageSize=10"
        )
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json).toMatchObject({
        categories: ["UI/UX Design", "Web Development"],
        allOrderedIds: ["item-1", "item-2"],
        total: 1,
        page: 2,
        pageSize: 10,
        totalPages: 1,
      });
      expect(json.items).toHaveLength(1);
      expect(json.items[0]).toMatchObject({
        id: "item-1",
        slug: "finance-management-app",
        galleryCount: 3,
      });
      expect(json.items[0]).not.toHaveProperty("caseStudy");

      const expectedWhere = {
        status: "PUBLISHED",
        category: { equals: "UI/UX Design", mode: "insensitive" },
        isFeatured: true,
        OR: [
          { title: { contains: "finance", mode: "insensitive" } },
          { slug: { contains: "finance", mode: "insensitive" } },
          { clientName: { contains: "finance", mode: "insensitive" } },
          { category: { contains: "finance", mode: "insensitive" } },
          { summary: { contains: "finance", mode: "insensitive" } },
        ],
      };

      expect(mockPortfolioCount).toHaveBeenCalledWith({ where: expectedWhere });
      expect(mockPortfolioFindMany).toHaveBeenNthCalledWith(1, {
        where: expectedWhere,
        select: expect.objectContaining({
          id: true,
          slug: true,
          title: true,
          thumbnail: expect.any(Object),
          _count: { select: { gallery: true } },
        }),
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        skip: 10,
        take: 10,
      });
      // Ensure caseStudy JSONB is omitted from list query select
      expect(
        mockPortfolioFindMany.mock.calls[0][0].select
      ).not.toHaveProperty("caseStudy");

      expect(mockPortfolioFindMany).toHaveBeenNthCalledWith(2, {
        select: { category: true },
        distinct: ["category"],
      });
      expect(mockPortfolioFindMany).toHaveBeenNthCalledWith(3, {
        select: { id: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });
    });

    it("returns totalPages: 0 when total is 0", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockPortfolioCount.mockResolvedValueOnce(0);
      mockPortfolioFindMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);

      const res = await GET(
        new NextRequest("http://localhost/api/admin/portfolio")
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json).toEqual({
        items: [],
        categories: [],
        allOrderedIds: [],
        total: 0,
        page: 1,
        pageSize: 20,
        totalPages: 0,
      });
    });
  });

  describe("POST /api/admin/portfolio", () => {
    it("returns 401 JSON when unauthenticated", async () => {
      mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());

      const res = await POST(
        new NextRequest("http://localhost/api/admin/portfolio", {
          method: "POST",
          body: JSON.stringify(VALID_PORTFOLIO_BODY),
        })
      );
      expect(res.status).toBe(401);
    });

    it("returns 422 on invalid JSON, Zod validation errors, and reserved slugs", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      const badJsonRes = await POST(
        new NextRequest("http://localhost/api/admin/portfolio", {
          method: "POST",
          body: "{bad-json",
        })
      );
      expect(badJsonRes.status).toBe(422);

      const zodRes = await POST(
        new NextRequest("http://localhost/api/admin/portfolio", {
          method: "POST",
          body: JSON.stringify({
            ...VALID_PORTFOLIO_BODY,
            projectUrl: "javascript:alert(1)",
            unknownExtraField: true,
          }),
        })
      );
      expect(zodRes.status).toBe(422);

      for (const reserved of ["new", "edit", "admin", "api", " NEW "]) {
        const reservedRes = await POST(
          new NextRequest("http://localhost/api/admin/portfolio", {
            method: "POST",
            body: JSON.stringify({
              ...VALID_PORTFOLIO_BODY,
              slug: reserved,
            }),
          })
        );
        expect(reservedRes.status).toBe(422);
      }

      expect(mockTransaction).not.toHaveBeenCalled();
    });

    it("returns 409 on duplicate slug lookup and 422 on missing thumbnailId or gallery mediaAssetId", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPortfolioFindUnique.mockResolvedValueOnce({ id: "existing-id" });
      const duplicateRes = await POST(
        new NextRequest("http://localhost/api/admin/portfolio", {
          method: "POST",
          body: JSON.stringify(VALID_PORTFOLIO_BODY),
        })
      );
      expect(duplicateRes.status).toBe(409);

      // Missing thumbnailId in MediaAsset
      mockPortfolioFindUnique.mockResolvedValueOnce(null);
      mockMediaAssetFindMany.mockResolvedValueOnce([]);
      const missingThumbRes = await POST(
        new NextRequest("http://localhost/api/admin/portfolio", {
          method: "POST",
          body: JSON.stringify({
            ...VALID_PORTFOLIO_BODY,
            thumbnailId: "missing-thumb",
          }),
        })
      );
      expect(missingThumbRes.status).toBe(422);

      // Missing gallery[].mediaAssetId in MediaAsset
      mockPortfolioFindUnique.mockResolvedValueOnce(null);
      mockMediaAssetFindMany.mockResolvedValueOnce([
        { id: "asset-1", secureUrl: "https://res.cloudinary.com/demo/1.png" },
      ]);
      const missingGalleryAssetRes = await POST(
        new NextRequest("http://localhost/api/admin/portfolio", {
          method: "POST",
          body: JSON.stringify({
            ...VALID_PORTFOLIO_BODY,
            gallery: [
              { mediaAssetId: "asset-1", altText: "Ok" },
              { mediaAssetId: "asset-missing", altText: "Missing" },
            ],
          }),
        })
      );
      expect(missingGalleryAssetRes.status).toBe(422);
      expect(mockTransaction).not.toHaveBeenCalled();
    });

    it("maps Prisma P2002 to 409 and P2003 to 422 without revalidating", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPortfolioFindUnique.mockResolvedValueOnce(null);
      mockPortfolioAggregate.mockResolvedValueOnce({ _max: { sortOrder: 0 } });
      mockTransaction.mockRejectedValueOnce({ code: "P2002" });

      const p2002Res = await POST(
        new NextRequest("http://localhost/api/admin/portfolio", {
          method: "POST",
          body: JSON.stringify(VALID_PORTFOLIO_BODY),
        })
      );
      expect(p2002Res.status).toBe(409);

      mockPortfolioFindUnique.mockResolvedValueOnce(null);
      mockPortfolioAggregate.mockResolvedValueOnce({ _max: { sortOrder: 0 } });
      mockTransaction.mockRejectedValueOnce({ code: "P2003" });

      const p2003Res = await POST(
        new NextRequest("http://localhost/api/admin/portfolio", {
          method: "POST",
          body: JSON.stringify(VALID_PORTFOLIO_BODY),
        })
      );
      expect(p2003Res.status).toBe(422);
      expect(mockRevalidatePublicPortfolioPaths).not.toHaveBeenCalled();
    });

    it("auto-assigns sortOrder = (_max.sortOrder ?? -1) + 1, synthesizes caseStudy when null with non-empty gallery, creates PortfolioMedia rows, revalidates, and returns 201", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPortfolioFindUnique.mockResolvedValueOnce(null);
      mockMediaAssetFindMany.mockResolvedValueOnce([
        {
          id: "thumb-1",
          secureUrl: "https://res.cloudinary.com/demo/thumb.png",
        },
        {
          id: "gal-1",
          secureUrl: "https://res.cloudinary.com/demo/gal-1.png",
        },
        {
          id: "gal-2",
          secureUrl: "https://res.cloudinary.com/demo/gal-2.png",
        },
      ]);
      // Existing max sortOrder = null -> 0
      mockPortfolioAggregate.mockResolvedValueOnce({
        _max: { sortOrder: null },
      });
      mockTxPortfolioCreate.mockResolvedValueOnce({ id: "item-new" });
      mockTxPortfolioMediaCreateMany.mockResolvedValueOnce({ count: 2 });

      const createdRecord = {
        id: "item-new",
        ...VALID_PORTFOLIO_BODY,
        slug: "finance-management-app",
        sortOrder: 0,
        thumbnailId: "thumb-1",
        thumbnail: makeMediaAsset(
          "thumb-1",
          "https://res.cloudinary.com/demo/thumb.png"
        ),
        caseStudy: {
          deliverables: [],
          metrics: [],
          gallery: [
            {
              src: "https://res.cloudinary.com/demo/gal-1.png",
              alt: "Screen 1",
              caption: "Overview",
            },
            {
              src: "https://res.cloudinary.com/demo/gal-2.png",
              alt: "",
            },
          ],
        },
        gallery: [
          {
            id: "pm-1",
            sortOrder: 0,
            altText: "Screen 1",
            caption: "Overview",
            mediaAssetId: "gal-1",
            mediaAsset: makeMediaAsset(
              "gal-1",
              "https://res.cloudinary.com/demo/gal-1.png"
            ),
          },
          {
            id: "pm-2",
            sortOrder: 1,
            altText: null,
            caption: null,
            mediaAssetId: "gal-2",
            mediaAsset: makeMediaAsset(
              "gal-2",
              "https://res.cloudinary.com/demo/gal-2.png"
            ),
          },
        ],
        createdAt: new Date("2026-12-08T00:00:00.000Z"),
        updatedAt: new Date("2026-12-08T00:00:00.000Z"),
      };
      mockTxPortfolioFindUniqueOrThrow.mockResolvedValueOnce(createdRecord);

      const res = await POST(
        new NextRequest("http://localhost/api/admin/portfolio", {
          method: "POST",
          body: JSON.stringify({
            ...VALID_PORTFOLIO_BODY,
            slug: "  FINANCE-MANAGEMENT-APP  ",
            thumbnailId: "thumb-1",
            caseStudy: null,
            gallery: [
              {
                mediaAssetId: "gal-1",
                altText: "  Screen 1  ",
                caption: "  Overview  ",
              },
              {
                mediaAssetId: "gal-2",
                altText: "   ",
                caption: "",
              },
            ],
          }),
        })
      );
      const json = await res.json();

      expect(res.status).toBe(201);
      expect(mockTxPortfolioCreate).toHaveBeenCalledWith({
        data: expect.objectContaining({
          slug: "finance-management-app",
          sortOrder: 0,
          thumbnailId: "thumb-1",
          caseStudy: {
            deliverables: [],
            metrics: [],
            gallery: [
              {
                src: "https://res.cloudinary.com/demo/gal-1.png",
                alt: "Screen 1",
                caption: "Overview",
              },
              {
                src: "https://res.cloudinary.com/demo/gal-2.png",
                alt: "",
              },
            ],
          },
        }),
        select: { id: true },
      });

      expect(mockTxPortfolioMediaCreateMany).toHaveBeenCalledWith({
        data: [
          {
            portfolioItemId: "item-new",
            mediaAssetId: "gal-1",
            sortOrder: 0,
            altText: "Screen 1",
            caption: "Overview",
          },
          {
            portfolioItemId: "item-new",
            mediaAssetId: "gal-2",
            sortOrder: 1,
            altText: null,
            caption: null,
          },
        ],
      });

      expect(mockRevalidatePublicPortfolioPaths).toHaveBeenCalledWith(
        "finance-management-app"
      );
      expect(json.item).toMatchObject({
        id: "item-new",
        slug: "finance-management-app",
        galleryCount: 2,
      });
      expect(json.item.caseStudy).toEqual({
        deliverables: [],
        metrics: [],
        gallery: [
          {
            src: "https://res.cloudinary.com/demo/gal-1.png",
            alt: "Screen 1",
            caption: "Overview",
          },
          {
            src: "https://res.cloudinary.com/demo/gal-2.png",
            alt: "",
          },
        ],
      });
    });

    it("honors explicit sortOrder, strips client caseStudy.gallery, and uses (_max.sortOrder + 1) when existing rows exist", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      // Existing _max.sortOrder: 4 -> 5
      mockPortfolioFindUnique.mockResolvedValueOnce(null);
      mockPortfolioAggregate.mockResolvedValueOnce({ _max: { sortOrder: 4 } });
      mockTxPortfolioCreate.mockResolvedValueOnce({ id: "item-5" });
      mockTxPortfolioFindUniqueOrThrow.mockResolvedValueOnce({
        id: "item-5",
        ...VALID_PORTFOLIO_BODY,
        slug: "auto-order",
        sortOrder: 5,
        thumbnailId: null,
        thumbnail: null,
        caseStudy: {
          role: "Lead Designer",
          deliverables: ["UI Kit"],
          metrics: [],
          gallery: [],
        },
        gallery: [],
        createdAt: new Date("2026-12-08T00:00:00.000Z"),
        updatedAt: new Date("2026-12-08T00:00:00.000Z"),
      });

      const autoOrderRes = await POST(
        new NextRequest("http://localhost/api/admin/portfolio", {
          method: "POST",
          body: JSON.stringify({
            ...VALID_PORTFOLIO_BODY,
            slug: "auto-order",
            caseStudy: {
              role: "Lead Designer",
              deliverables: ["UI Kit"],
              metrics: [],
              gallery: [{ src: "https://evil.com/spoof.png", alt: "Spoof" }],
            },
          }),
        })
      );
      expect(autoOrderRes.status).toBe(201);
      expect(mockTxPortfolioCreate).toHaveBeenCalledWith({
        data: expect.objectContaining({
          sortOrder: 5,
          caseStudy: {
            role: "Lead Designer",
            deliverables: ["UI Kit"],
            metrics: [],
            gallery: [],
          },
        }),
        select: { id: true },
      });
      expect(mockTxPortfolioMediaCreateMany).not.toHaveBeenCalled();

      // Explicit sortOrder bypasses aggregate
      vi.clearAllMocks();
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
      mockTransaction.mockImplementation(
        async (callback: (tx: unknown) => Promise<unknown>) =>
          callback({
            portfolioItem: {
              create: mockTxPortfolioCreate,
              findUniqueOrThrow: mockTxPortfolioFindUniqueOrThrow,
            },
            portfolioMedia: {
              createMany: mockTxPortfolioMediaCreateMany,
            },
          })
      );
      mockPortfolioFindUnique.mockResolvedValueOnce(null);
      mockTxPortfolioCreate.mockResolvedValueOnce({ id: "item-explicit" });
      mockTxPortfolioFindUniqueOrThrow.mockResolvedValueOnce({
        id: "item-explicit",
        ...VALID_PORTFOLIO_BODY,
        slug: "explicit-order",
        sortOrder: 12,
        thumbnailId: null,
        thumbnail: null,
        caseStudy: null,
        gallery: [],
        createdAt: new Date("2026-12-08T00:00:00.000Z"),
        updatedAt: new Date("2026-12-08T00:00:00.000Z"),
      });

      const explicitRes = await POST(
        new NextRequest("http://localhost/api/admin/portfolio", {
          method: "POST",
          body: JSON.stringify({
            ...VALID_PORTFOLIO_BODY,
            slug: "explicit-order",
            sortOrder: 12,
          }),
        })
      );
      expect(explicitRes.status).toBe(201);
      expect(mockPortfolioAggregate).not.toHaveBeenCalled();
      expect(mockTxPortfolioCreate).toHaveBeenCalledWith({
        data: expect.objectContaining({ sortOrder: 12 }),
        select: { id: true },
      });
    });
  });
});
