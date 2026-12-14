import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";
import { SEED_SERVICES } from "@/lib/seed-data/services";

const {
  mockRequireAdminApi,
  mockServiceCount,
  mockServiceFindMany,
  mockServiceFindUnique,
  mockServiceCreate,
  mockTemplateFindUnique,
  mockMediaAssetFindUnique,
  mockRevalidatePublicServicePaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockServiceCount: vi.fn(),
  mockServiceFindMany: vi.fn(),
  mockServiceFindUnique: vi.fn(),
  mockServiceCreate: vi.fn(),
  mockTemplateFindUnique: vi.fn(),
  mockMediaAssetFindUnique: vi.fn(),
  mockRevalidatePublicServicePaths: vi.fn(),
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
    service: {
      count: mockServiceCount,
      findMany: mockServiceFindMany,
      findUnique: mockServiceFindUnique,
      create: mockServiceCreate,
    },
    serviceTemplate: {
      findUnique: mockTemplateFindUnique,
    },
    mediaAsset: {
      findUnique: mockMediaAssetFindUnique,
    },
  },
}));

vi.mock("@/lib/cms/service-revalidate", () => ({
  revalidatePublicServicePaths: mockRevalidatePublicServicePaths,
}));

import { GET, POST } from "./route";

const VALID_WEB_DEV_SECTIONS = SEED_SERVICES.find(
  (s) => s.slug === "web-development"
)!.sections;

describe("/api/admin/services (Spec 0006 AC-1, AC-3, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/admin/services", () => {
    it("returns 401 when unauthenticated", async () => {
      mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());
      const res = await GET(
        new NextRequest("http://localhost/api/admin/services")
      );
      expect(res.status).toBe(401);
    });

    it("returns 422 on invalid query parameters", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      const res = await GET(
        new NextRequest("http://localhost/api/admin/services?pageSize=999")
      );
      expect(res.status).toBe(422);
    });

    it("applies q/status/templateKey filters, sortOrder ordering, computes isSystemService and totalPages, and omits sections", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockServiceCount.mockResolvedValueOnce(25);
      mockServiceFindMany.mockResolvedValueOnce([
        {
          id: "svc-1",
          slug: "web-development",
          title: "Web Development",
          shortDescription: "Full-stack engineering",
          status: "PUBLISHED",
          sortOrder: 1,
          seoTitle: null,
          seoDescription: null,
          templateId: "tpl-dev",
          heroImageId: "media-1",
          template: {
            id: "tpl-dev",
            key: "web-development",
            name: "Web Development Template",
          },
          heroImage: {
            id: "media-1",
            secureUrl: "https://res.cloudinary.com/demo/dev.png",
            altText: "Dev",
            filename: "dev.png",
            mimeType: "image/png",
            width: 800,
            height: 600,
          },
          createdAt: "2026-12-08T00:00:00.000Z",
          updatedAt: "2026-12-08T00:00:00.000Z",
        },
        {
          id: "svc-2",
          slug: "nextjs-migration",
          title: "Next.js Migration",
          shortDescription: "App Router upgrades",
          status: "DRAFT",
          sortOrder: 4,
          seoTitle: null,
          seoDescription: null,
          templateId: "tpl-dev",
          heroImageId: null,
          template: {
            id: "tpl-dev",
            key: "web-development",
            name: "Web Development Template",
          },
          heroImage: null,
          createdAt: "2026-12-08T00:00:00.000Z",
          updatedAt: "2026-12-08T00:00:00.000Z",
        },
      ]);

      const res = await GET(
        new NextRequest(
          "http://localhost/api/admin/services?q=web&status=PUBLISHED&templateKey=web-development&page=2&pageSize=10"
        )
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.total).toBe(25);
      expect(json.page).toBe(2);
      expect(json.pageSize).toBe(10);
      expect(json.totalPages).toBe(3);
      expect(json.items).toHaveLength(2);
      expect(json.items[0].isSystemService).toBe(true);
      expect(json.items[1].isSystemService).toBe(false);
      expect(json.items[0]).not.toHaveProperty("sections");

      expect(mockServiceFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            status: "PUBLISHED",
            template: { key: "web-development" },
            OR: [
              { title: { contains: "web", mode: "insensitive" } },
              { slug: { contains: "web", mode: "insensitive" } },
              { shortDescription: { contains: "web", mode: "insensitive" } },
            ],
          },
          orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
          skip: 10,
          take: 10,
        })
      );
    });

    it("returns totalPages: 0 when total is 0", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockServiceCount.mockResolvedValueOnce(0);
      mockServiceFindMany.mockResolvedValueOnce([]);

      const res = await GET(
        new NextRequest("http://localhost/api/admin/services")
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.totalPages).toBe(0);
      expect(json.items).toEqual([]);
    });
  });

  describe("POST /api/admin/services", () => {
    it("returns 401 when unauthenticated", async () => {
      mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());
      const res = await POST(
        new NextRequest("http://localhost/api/admin/services", {
          method: "POST",
          body: JSON.stringify({}),
        })
      );
      expect(res.status).toBe(401);
    });

    it("returns 404 when templateId does not exist", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockTemplateFindUnique.mockResolvedValueOnce(null);

      const res = await POST(
        new NextRequest("http://localhost/api/admin/services", {
          method: "POST",
          body: JSON.stringify({
            title: "Technical SEO",
            slug: "technical-seo",
            shortDescription: "Audit and speed",
            templateId: "missing-tpl",
            sections: VALID_WEB_DEV_SECTIONS,
          }),
        })
      );

      expect(res.status).toBe(404);
    });

    it("returns 422 for reserved slug, unknown heroImageId, invalid sections, and Prisma P2003", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      // Reserved slug (website-development)
      const reservedRes = await POST(
        new NextRequest("http://localhost/api/admin/services", {
          method: "POST",
          body: JSON.stringify({
            title: "Website Dev",
            slug: "website-development",
            shortDescription: "Desc",
            templateId: "tpl-dev",
            sections: VALID_WEB_DEV_SECTIONS,
          }),
        })
      );
      expect(reservedRes.status).toBe(422);
      expect(mockTemplateFindUnique).not.toHaveBeenCalled();

      // Unknown heroImageId
      mockTemplateFindUnique.mockResolvedValue({
        id: "tpl-dev",
        key: "web-development",
        name: "Web Development Template",
      });
      mockMediaAssetFindUnique.mockResolvedValueOnce(null);

      const missingHeroRes = await POST(
        new NextRequest("http://localhost/api/admin/services", {
          method: "POST",
          body: JSON.stringify({
            title: "Technical SEO",
            slug: "technical-seo",
            shortDescription: "Desc",
            templateId: "tpl-dev",
            heroImageId: "missing-media",
            sections: VALID_WEB_DEV_SECTIONS,
          }),
        })
      );
      expect(missingHeroRes.status).toBe(422);

      // Invalid sections
      const invalidSectionsRes = await POST(
        new NextRequest("http://localhost/api/admin/services", {
          method: "POST",
          body: JSON.stringify({
            title: "Technical SEO",
            slug: "technical-seo",
            shortDescription: "Desc",
            templateId: "tpl-dev",
            sections: { hero: { title: "" } },
          }),
        })
      );
      expect(invalidSectionsRes.status).toBe(422);

      // Prisma P2003 on create
      mockServiceFindUnique.mockResolvedValueOnce(null);
      mockMediaAssetFindUnique.mockResolvedValueOnce({ id: "media-1" });
      mockServiceCreate.mockRejectedValueOnce({ code: "P2003" });

      const p2003Res = await POST(
        new NextRequest("http://localhost/api/admin/services", {
          method: "POST",
          body: JSON.stringify({
            title: "Technical SEO",
            slug: "technical-seo",
            shortDescription: "Desc",
            templateId: "tpl-dev",
            heroImageId: "media-1",
            sections: VALID_WEB_DEV_SECTIONS,
          }),
        })
      );
      expect(p2003Res.status).toBe(422);
    });

    it("returns 409 when slug already exists or Prisma throws P2002", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
      mockTemplateFindUnique.mockResolvedValue({
        id: "tpl-dev",
        key: "web-development",
        name: "Web Development Template",
      });

      mockServiceFindUnique.mockResolvedValueOnce({ id: "existing-svc" });
      const duplicateRes = await POST(
        new NextRequest("http://localhost/api/admin/services", {
          method: "POST",
          body: JSON.stringify({
            title: "Technical SEO",
            slug: "technical-seo",
            shortDescription: "Desc",
            templateId: "tpl-dev",
            sections: VALID_WEB_DEV_SECTIONS,
          }),
        })
      );
      expect(duplicateRes.status).toBe(409);

      mockServiceFindUnique.mockResolvedValueOnce(null);
      mockServiceCreate.mockRejectedValueOnce({ code: "P2002" });
      const p2002Res = await POST(
        new NextRequest("http://localhost/api/admin/services", {
          method: "POST",
          body: JSON.stringify({
            title: "Technical SEO",
            slug: "technical-seo",
            shortDescription: "Desc",
            templateId: "tpl-dev",
            sections: VALID_WEB_DEV_SECTIONS,
          }),
        })
      );
      expect(p2002Res.status).toBe(409);
    });

    it("creates a custom service (201), normalizes empty optional fields, links heroImageId, and revalidates locale paths", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockTemplateFindUnique.mockResolvedValueOnce({
        id: "tpl-dev",
        key: "web-development",
        name: "Web Development Template",
      });
      mockMediaAssetFindUnique.mockResolvedValueOnce({ id: "media-hero" });
      mockServiceFindUnique.mockResolvedValueOnce(null);

      const createdRecord = {
        id: "svc-new",
        slug: "technical-seo",
        title: "Technical SEO",
        shortDescription: "Crawlability & speed.",
        status: "PUBLISHED",
        sortOrder: 3,
        seoTitle: null,
        seoDescription: null,
        templateId: "tpl-dev",
        heroImageId: "media-hero",
        template: {
          id: "tpl-dev",
          key: "web-development",
          name: "Web Development Template",
        },
        heroImage: {
          id: "media-hero",
          secureUrl: "https://res.cloudinary.com/demo/hero.png",
          altText: "Hero",
          filename: "hero.png",
          mimeType: "image/png",
          width: 1200,
          height: 800,
        },
        sections: VALID_WEB_DEV_SECTIONS,
      };
      mockServiceCreate.mockResolvedValueOnce(createdRecord);

      const res = await POST(
        new NextRequest("http://localhost/api/admin/services", {
          method: "POST",
          body: JSON.stringify({
            title: "Technical SEO",
            slug: "Technical-SEO",
            shortDescription: "Crawlability & speed.",
            templateId: "tpl-dev",
            status: "PUBLISHED",
            sortOrder: 3,
            heroImageId: "media-hero",
            sections: VALID_WEB_DEV_SECTIONS,
            seoTitle: "",
            seoDescription: "   ",
          }),
        })
      );
      const json = await res.json();

      expect(res.status).toBe(201);
      expect(json.item.isSystemService).toBe(false);
      expect(mockServiceCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            slug: "technical-seo",
            status: "PUBLISHED",
            sortOrder: 3,
            heroImageId: "media-hero",
            seoTitle: null,
            seoDescription: null,
          }),
        })
      );
      expect(mockRevalidatePublicServicePaths).toHaveBeenCalledWith(
        "technical-seo"
      );
    });
  });
});
