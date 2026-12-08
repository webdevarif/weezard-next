import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Prisma } from "@/generated/prisma/client";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const {
  mockRequireAdminApi,
  mockPortfolioFindUnique,
  mockPortfolioDelete,
  mockMediaAssetFindMany,
  mockTransaction,
  mockTxPortfolioMediaDeleteMany,
  mockTxPortfolioMediaCreateMany,
  mockTxPortfolioMediaFindMany,
  mockTxPortfolioUpdate,
  mockRevalidatePublicPortfolioPaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockPortfolioFindUnique: vi.fn(),
  mockPortfolioDelete: vi.fn(),
  mockMediaAssetFindMany: vi.fn(),
  mockTransaction: vi.fn(),
  mockTxPortfolioMediaDeleteMany: vi.fn(),
  mockTxPortfolioMediaCreateMany: vi.fn(),
  mockTxPortfolioMediaFindMany: vi.fn(),
  mockTxPortfolioUpdate: vi.fn(),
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
      findUnique: mockPortfolioFindUnique,
      delete: mockPortfolioDelete,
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

import { DELETE, GET, PATCH } from "./route";

function contextFor(id: string) {
  return { params: Promise.resolve({ id }) };
}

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

function makePortfolioDetailRow(overrides: Record<string, unknown> = {}) {
  return {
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
    caseStudy: {
      role: "Product Design",
      deliverables: ["UI Kit"],
      metrics: [{ label: "NPS", value: "74" }],
      gallery: [],
    },
    gallery: [],
    createdAt: new Date("2026-12-08T00:00:00.000Z"),
    updatedAt: new Date("2026-12-08T01:00:00.000Z"),
    ...overrides,
  };
}

describe("/api/admin/portfolio/[id] (Spec 0009 AC-3, AC-4, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTransaction.mockImplementation(
      async (callback: (tx: unknown) => Promise<unknown>) =>
        callback({
          portfolioMedia: {
            deleteMany: mockTxPortfolioMediaDeleteMany,
            createMany: mockTxPortfolioMediaCreateMany,
            findMany: mockTxPortfolioMediaFindMany,
          },
          portfolioItem: {
            update: mockTxPortfolioUpdate,
          },
        })
    );
  });

  it("returns 401 JSON on GET, PATCH, and DELETE when unauthenticated", async () => {
    mockRequireAdminApi.mockRejectedValue(new AdminUnauthorizedError());

    const getRes = await GET(
      new NextRequest("http://localhost/api/admin/portfolio/item-1"),
      contextFor("item-1")
    );
    const patchRes = await PATCH(
      new NextRequest("http://localhost/api/admin/portfolio/item-1", {
        method: "PATCH",
        body: JSON.stringify({ title: "Updated" }),
      }),
      contextFor("item-1")
    );
    const deleteRes = await DELETE(
      new NextRequest("http://localhost/api/admin/portfolio/item-1", {
        method: "DELETE",
      }),
      contextFor("item-1")
    );

    expect(getRes.status).toBe(401);
    expect(patchRes.status).toBe(401);
    expect(deleteRes.status).toBe(401);
  });

  describe("GET /api/admin/portfolio/[id]", () => {
    it("returns 404 when missing and 200 { item } with ordered gallery when found", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPortfolioFindUnique.mockResolvedValueOnce(null);
      const missingRes = await GET(
        new NextRequest("http://localhost/api/admin/portfolio/missing"),
        contextFor("missing")
      );
      expect(missingRes.status).toBe(404);

      mockPortfolioFindUnique.mockResolvedValueOnce(
        makePortfolioDetailRow({
          gallery: [
            {
              id: "pm-2",
              sortOrder: 1,
              altText: "Second",
              caption: null,
              mediaAssetId: "asset-2",
              mediaAsset: makeMediaAsset(
                "asset-2",
                "https://res.cloudinary.com/demo/2.png"
              ),
            },
            {
              id: "pm-1",
              sortOrder: 0,
              altText: "First",
              caption: "Main",
              mediaAssetId: "asset-1",
              mediaAsset: makeMediaAsset(
                "asset-1",
                "https://res.cloudinary.com/demo/1.png"
              ),
            },
          ],
        })
      );

      const okRes = await GET(
        new NextRequest("http://localhost/api/admin/portfolio/item-1"),
        contextFor("item-1")
      );
      const json = await okRes.json();

      expect(okRes.status).toBe(200);
      expect(json.item.id).toBe("item-1");
      expect(json.item.gallery.map((g: { id: string }) => g.id)).toEqual([
        "pm-1",
        "pm-2",
      ]);
      expect(json.item.caseStudy.gallery).toEqual([
        {
          src: "https://res.cloudinary.com/demo/1.png",
          alt: "First",
          caption: "Main",
        },
        {
          src: "https://res.cloudinary.com/demo/2.png",
          alt: "Second",
        },
      ]);
    });
  });

  describe("PATCH /api/admin/portfolio/[id]", () => {
    it("returns 422 on invalid JSON, .strict() extra key, or unsafe projectUrl before querying DB", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      const badJsonRes = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "PATCH",
          body: "{bad",
        }),
        contextFor("item-1")
      );
      expect(badJsonRes.status).toBe(422);

      const extraKeyRes = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "PATCH",
          body: JSON.stringify({ unexpectedKey: "nope" }),
        }),
        contextFor("item-1")
      );
      expect(extraKeyRes.status).toBe(422);

      const unsafeUrlRes = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "PATCH",
          body: JSON.stringify({ projectUrl: "javascript:alert(1)" }),
        }),
        contextFor("item-1")
      );
      expect(unsafeUrlRes.status).toBe(422);

      expect(mockPortfolioFindUnique).not.toHaveBeenCalled();
    });

    it("returns 404 when item is missing or Prisma throws P2025", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPortfolioFindUnique.mockResolvedValueOnce(null);
      const missingRes = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/missing", {
          method: "PATCH",
          body: JSON.stringify({ title: "Updated" }),
        }),
        contextFor("missing")
      );
      expect(missingRes.status).toBe(404);

      mockPortfolioFindUnique.mockResolvedValueOnce({
        id: "item-1",
        slug: "finance-app",
        caseStudy: null,
      });
      mockTransaction.mockRejectedValueOnce({ code: "P2025" });
      const p2025Res = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "PATCH",
          body: JSON.stringify({ title: "Updated" }),
        }),
        contextFor("item-1")
      );
      expect(p2025Res.status).toBe(404);
      expect(mockRevalidatePublicPortfolioPaths).not.toHaveBeenCalled();
    });

    it("returns 422 on reserved slug or missing thumbnailId/gallery mediaAssetId, 409 on duplicate slug/P2002, and 422 on P2003", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      // Reserved slug
      mockPortfolioFindUnique.mockResolvedValueOnce({
        id: "item-1",
        slug: "finance-app",
        caseStudy: null,
      });
      const reservedRes = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "PATCH",
          body: JSON.stringify({ slug: "edit" }),
        }),
        contextFor("item-1")
      );
      expect(reservedRes.status).toBe(422);

      // Duplicate slug lookup
      mockPortfolioFindUnique
        .mockResolvedValueOnce({
          id: "item-1",
          slug: "finance-app",
          caseStudy: null,
        })
        .mockResolvedValueOnce({ id: "item-2" });
      const duplicateRes = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "PATCH",
          body: JSON.stringify({ slug: "taken-slug" }),
        }),
        contextFor("item-1")
      );
      expect(duplicateRes.status).toBe(409);

      // Missing thumbnailId
      mockPortfolioFindUnique.mockResolvedValueOnce({
        id: "item-1",
        slug: "finance-app",
        caseStudy: null,
      });
      mockMediaAssetFindMany.mockResolvedValueOnce([]);
      const missingThumbRes = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "PATCH",
          body: JSON.stringify({ thumbnailId: "missing-thumb" }),
        }),
        contextFor("item-1")
      );
      expect(missingThumbRes.status).toBe(422);

      // Missing gallery[].mediaAssetId
      mockPortfolioFindUnique.mockResolvedValueOnce({
        id: "item-1",
        slug: "finance-app",
        caseStudy: null,
      });
      mockMediaAssetFindMany.mockResolvedValueOnce([]);
      const missingGalRes = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "PATCH",
          body: JSON.stringify({
            gallery: [{ mediaAssetId: "missing-gal" }],
          }),
        }),
        contextFor("item-1")
      );
      expect(missingGalRes.status).toBe(422);

      // P2002 on update
      mockPortfolioFindUnique
        .mockResolvedValueOnce({
          id: "item-1",
          slug: "finance-app",
          caseStudy: null,
        })
        .mockResolvedValueOnce(null);
      mockTransaction.mockRejectedValueOnce({ code: "P2002" });
      const p2002Res = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "PATCH",
          body: JSON.stringify({ slug: "race-slug" }),
        }),
        contextFor("item-1")
      );
      expect(p2002Res.status).toBe(409);

      // P2003 on update
      mockPortfolioFindUnique.mockResolvedValueOnce({
        id: "item-1",
        slug: "finance-app",
        caseStudy: null,
      });
      mockMediaAssetFindMany.mockResolvedValueOnce([
        { id: "thumb-1", secureUrl: "https://res.cloudinary.com/demo/t.png" },
      ]);
      mockTransaction.mockRejectedValueOnce({ code: "P2003" });
      const p2003Res = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "PATCH",
          body: JSON.stringify({ thumbnailId: "thumb-1" }),
        }),
        contextFor("item-1")
      );
      expect(p2003Res.status).toBe(422);
      expect(mockRevalidatePublicPortfolioPaths).not.toHaveBeenCalled();
    });

    it("replaces PortfolioMedia rows atomically and syncs caseStudy.gallery when gallery is provided (preserving existing caseStudy if omitted)", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPortfolioFindUnique.mockResolvedValueOnce({
        id: "item-1",
        slug: "finance-app",
        caseStudy: {
          role: "Lead Design",
          deliverables: ["Design System"],
          metrics: [{ label: "Conversion", value: "+40%" }],
          gallery: [{ src: "https://res.cloudinary.com/demo/old.png", alt: "Old" }],
        },
      });
      mockMediaAssetFindMany.mockResolvedValueOnce([
        {
          id: "asset-new-1",
          secureUrl: "https://res.cloudinary.com/demo/new-1.png",
        },
        {
          id: "asset-new-2",
          secureUrl: "https://res.cloudinary.com/demo/new-2.png",
        },
      ]);
      mockTxPortfolioMediaDeleteMany.mockResolvedValueOnce({ count: 1 });
      mockTxPortfolioMediaCreateMany.mockResolvedValueOnce({ count: 2 });
      mockTxPortfolioUpdate.mockResolvedValueOnce(
        makePortfolioDetailRow({
          caseStudy: {
            role: "Lead Design",
            deliverables: ["Design System"],
            metrics: [{ label: "Conversion", value: "+40%" }],
            gallery: [
              {
                src: "https://res.cloudinary.com/demo/new-1.png",
                alt: "New 1",
                caption: "First",
              },
              {
                src: "https://res.cloudinary.com/demo/new-2.png",
                alt: "",
              },
            ],
          },
          gallery: [
            {
              id: "pm-new-1",
              sortOrder: 0,
              altText: "New 1",
              caption: "First",
              mediaAssetId: "asset-new-1",
              mediaAsset: makeMediaAsset(
                "asset-new-1",
                "https://res.cloudinary.com/demo/new-1.png"
              ),
            },
            {
              id: "pm-new-2",
              sortOrder: 1,
              altText: null,
              caption: null,
              mediaAssetId: "asset-new-2",
              mediaAsset: makeMediaAsset(
                "asset-new-2",
                "https://res.cloudinary.com/demo/new-2.png"
              ),
            },
          ],
        })
      );

      const res = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "PATCH",
          body: JSON.stringify({
            gallery: [
              {
                mediaAssetId: "asset-new-1",
                altText: "  New 1  ",
                caption: "  First  ",
              },
              {
                mediaAssetId: "asset-new-2",
                altText: "",
                caption: "  ",
              },
            ],
          }),
        }),
        contextFor("item-1")
      );

      expect(res.status).toBe(200);
      expect(mockTxPortfolioMediaDeleteMany).toHaveBeenCalledWith({
        where: { portfolioItemId: "item-1" },
      });
      expect(mockTxPortfolioMediaCreateMany).toHaveBeenCalledWith({
        data: [
          {
            portfolioItemId: "item-1",
            mediaAssetId: "asset-new-1",
            sortOrder: 0,
            altText: "New 1",
            caption: "First",
          },
          {
            portfolioItemId: "item-1",
            mediaAssetId: "asset-new-2",
            sortOrder: 1,
            altText: null,
            caption: null,
          },
        ],
      });
      expect(mockTxPortfolioUpdate).toHaveBeenCalledWith({
        where: { id: "item-1" },
        data: {
          caseStudy: {
            role: "Lead Design",
            deliverables: ["Design System"],
            metrics: [{ label: "Conversion", value: "+40%" }],
            gallery: [
              {
                src: "https://res.cloudinary.com/demo/new-1.png",
                alt: "New 1",
                caption: "First",
              },
              {
                src: "https://res.cloudinary.com/demo/new-2.png",
                alt: "",
              },
            ],
          },
        },
        include: expect.any(Object),
      });
      expect(mockRevalidatePublicPortfolioPaths).toHaveBeenCalledTimes(1);
      expect(mockRevalidatePublicPortfolioPaths).toHaveBeenCalledWith(
        "finance-app"
      );
    });

    it("clears PortfolioMedia and sets caseStudy to Prisma.DbNull when gallery: [] and caseStudy: null", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
      mockPortfolioFindUnique.mockResolvedValueOnce({
        id: "item-1",
        slug: "finance-app",
        caseStudy: { deliverables: [], metrics: [], gallery: [] },
      });
      mockTxPortfolioMediaDeleteMany.mockResolvedValueOnce({ count: 1 });
      mockTxPortfolioUpdate.mockResolvedValueOnce(
        makePortfolioDetailRow({ caseStudy: null, gallery: [] })
      );

      const res = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "PATCH",
          body: JSON.stringify({
            caseStudy: null,
            gallery: [],
          }),
        }),
        contextFor("item-1")
      );

      expect(res.status).toBe(200);
      expect(mockTxPortfolioMediaDeleteMany).toHaveBeenCalledWith({
        where: { portfolioItemId: "item-1" },
      });
      expect(mockTxPortfolioMediaCreateMany).not.toHaveBeenCalled();
      expect(mockTxPortfolioUpdate).toHaveBeenCalledWith({
        where: { id: "item-1" },
        data: {
          caseStudy: Prisma.DbNull,
        },
        include: expect.any(Object),
      });
    });

    it("critical invariant: updating caseStudy while omitting gallery preserves existing PortfolioMedia rows and re-derives caseStudy.gallery from them", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPortfolioFindUnique.mockResolvedValueOnce({
        id: "item-1",
        slug: "finance-app",
        caseStudy: {
          role: "Old Role",
          deliverables: [],
          metrics: [],
          gallery: [
            {
              src: "https://res.cloudinary.com/demo/existing-1.png",
              alt: "Existing 1",
            },
          ],
        },
      });

      mockTxPortfolioMediaFindMany.mockResolvedValueOnce([
        {
          id: "pm-existing-1",
          sortOrder: 0,
          altText: "Existing 1",
          caption: "Keep me",
          mediaAssetId: "asset-existing-1",
          mediaAsset: {
            secureUrl: "https://res.cloudinary.com/demo/existing-1.png",
          },
        },
      ]);

      mockTxPortfolioUpdate.mockResolvedValueOnce(
        makePortfolioDetailRow({
          caseStudy: {
            role: "New Role",
            deliverables: ["Architecture"],
            metrics: [{ label: "Speed", value: "2x" }],
            gallery: [
              {
                src: "https://res.cloudinary.com/demo/existing-1.png",
                alt: "Existing 1",
                caption: "Keep me",
              },
            ],
          },
          gallery: [
            {
              id: "pm-existing-1",
              sortOrder: 0,
              altText: "Existing 1",
              caption: "Keep me",
              mediaAssetId: "asset-existing-1",
              mediaAsset: makeMediaAsset(
                "asset-existing-1",
                "https://res.cloudinary.com/demo/existing-1.png"
              ),
            },
          ],
        })
      );

      const res = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "PATCH",
          body: JSON.stringify({
            caseStudy: {
              role: "  New Role  ",
              deliverables: ["Architecture"],
              metrics: [{ label: "Speed", value: "2x" }],
              // Even if client sends stale/empty gallery inside caseStudy, it is stripped
              gallery: [],
            },
          }),
        }),
        contextFor("item-1")
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(mockTxPortfolioMediaDeleteMany).not.toHaveBeenCalled();
      expect(mockTxPortfolioMediaCreateMany).not.toHaveBeenCalled();
      expect(mockTxPortfolioMediaFindMany).toHaveBeenCalledWith({
        where: { portfolioItemId: "item-1" },
        orderBy: { sortOrder: "asc" },
        include: {
          mediaAsset: {
            select: { secureUrl: true },
          },
        },
      });
      expect(mockTxPortfolioUpdate).toHaveBeenCalledWith({
        where: { id: "item-1" },
        data: {
          caseStudy: {
            role: "New Role",
            deliverables: ["Architecture"],
            metrics: [{ label: "Speed", value: "2x" }],
            gallery: [
              {
                src: "https://res.cloudinary.com/demo/existing-1.png",
                alt: "Existing 1",
                caption: "Keep me",
              },
            ],
          },
        },
        include: expect.any(Object),
      });
      expect(json.item.caseStudy.gallery).toEqual([
        {
          src: "https://res.cloudinary.com/demo/existing-1.png",
          alt: "Existing 1",
          caption: "Keep me",
        },
      ]);
      expect(json.item.gallery).toHaveLength(1);
    });

    it("revalidates both new and old slugs when slug is renamed", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPortfolioFindUnique
        .mockResolvedValueOnce({
          id: "item-1",
          slug: "old-slug",
          caseStudy: null,
        })
        .mockResolvedValueOnce(null);

      mockTxPortfolioUpdate.mockResolvedValueOnce(
        makePortfolioDetailRow({
          slug: "new-slug",
        })
      );

      const res = await PATCH(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "PATCH",
          body: JSON.stringify({ slug: "  NEW-SLUG  " }),
        }),
        contextFor("item-1")
      );

      expect(res.status).toBe(200);
      expect(mockRevalidatePublicPortfolioPaths).toHaveBeenCalledTimes(2);
      expect(mockRevalidatePublicPortfolioPaths).toHaveBeenNthCalledWith(
        1,
        "new-slug"
      );
      expect(mockRevalidatePublicPortfolioPaths).toHaveBeenNthCalledWith(
        2,
        "old-slug"
      );
    });
  });

  describe("DELETE /api/admin/portfolio/[id]", () => {
    it("returns 404 when item is missing or Prisma throws P2025", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPortfolioFindUnique.mockResolvedValueOnce(null);
      const missingRes = await DELETE(
        new NextRequest("http://localhost/api/admin/portfolio/missing", {
          method: "DELETE",
        }),
        contextFor("missing")
      );
      expect(missingRes.status).toBe(404);
      expect(mockPortfolioDelete).not.toHaveBeenCalled();

      mockPortfolioFindUnique.mockResolvedValueOnce({
        id: "item-1",
        slug: "finance-app",
      });
      mockPortfolioDelete.mockRejectedValueOnce({ code: "P2025" });
      const p2025Res = await DELETE(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "DELETE",
        }),
        contextFor("item-1")
      );
      expect(p2025Res.status).toBe(404);
      expect(mockRevalidatePublicPortfolioPaths).not.toHaveBeenCalled();
    });

    it("deletes item (200 { deleted: true, id }) and calls revalidatePublicPortfolioPaths(existing.slug)", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
      mockPortfolioFindUnique.mockResolvedValueOnce({
        id: "item-1",
        slug: "finance-app",
      });
      mockPortfolioDelete.mockResolvedValueOnce({ id: "item-1" });

      const res = await DELETE(
        new NextRequest("http://localhost/api/admin/portfolio/item-1", {
          method: "DELETE",
        }),
        contextFor("item-1")
      );

      expect(res.status).toBe(200);
      await expect(res.json()).resolves.toEqual({ deleted: true, id: "item-1" });
      expect(mockPortfolioDelete).toHaveBeenCalledWith({
        where: { id: "item-1" },
      });
      expect(mockRevalidatePublicPortfolioPaths).toHaveBeenCalledTimes(1);
      expect(mockRevalidatePublicPortfolioPaths).toHaveBeenCalledWith(
        "finance-app"
      );
    });
  });
});
