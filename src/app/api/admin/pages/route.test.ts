import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";
import { SEED_PAGES } from "@/lib/seed-data/pages";

const {
  mockRequireAdminApi,
  mockPageCount,
  mockPageFindMany,
  mockPageFindUnique,
  mockPageCreate,
  mockTemplateFindUnique,
  mockRevalidatePublicPagePaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockPageCount: vi.fn(),
  mockPageFindMany: vi.fn(),
  mockPageFindUnique: vi.fn(),
  mockPageCreate: vi.fn(),
  mockTemplateFindUnique: vi.fn(),
  mockRevalidatePublicPagePaths: vi.fn(),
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
    page: {
      count: mockPageCount,
      findMany: mockPageFindMany,
      findUnique: mockPageFindUnique,
      create: mockPageCreate,
    },
    pageTemplate: {
      findUnique: mockTemplateFindUnique,
    },
  },
}));

vi.mock("@/lib/cms/page-revalidate", () => ({
  revalidatePublicPagePaths: mockRevalidatePublicPagePaths,
}));

import { GET, POST } from "./route";

const VALID_BLOG_SECTIONS = SEED_PAGES.find((p) => p.slug === "blog")!.sections;

describe("/api/admin/pages (Spec 0005 AC-1, AC-3, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/admin/pages", () => {
    it("returns 401 when unauthenticated", async () => {
      mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());
      const res = await GET(new NextRequest("http://localhost/api/admin/pages"));
      expect(res.status).toBe(401);
    });

    it("returns 422 on invalid query parameters", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      const res = await GET(
        new NextRequest("http://localhost/api/admin/pages?pageSize=999")
      );
      expect(res.status).toBe(422);
    });

    it("applies search, status, templateKey filters, omits sections, computes isSystemPage and totalPages", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockPageCount.mockResolvedValueOnce(25);
      mockPageFindMany.mockResolvedValueOnce([
        {
          id: "pg-1",
          slug: "home",
          title: "Home",
          status: "PUBLISHED",
          seoTitle: null,
          seoDescription: null,
          ogImageUrl: null,
          publishedAt: "2026-12-08T00:00:00.000Z",
          templateId: "tpl-home",
          template: { id: "tpl-home", key: "home", name: "Home Page Template" },
          sections: { hero: {} },
          createdAt: "2026-12-08T00:00:00.000Z",
          updatedAt: "2026-12-08T00:00:00.000Z",
        },
        {
          id: "pg-2",
          slug: "summer-campaign",
          title: "Summer Campaign",
          status: "DRAFT",
          seoTitle: null,
          seoDescription: null,
          ogImageUrl: null,
          publishedAt: null,
          templateId: "tpl-home",
          template: { id: "tpl-home", key: "home", name: "Home Page Template" },
          sections: { hero: {} },
          createdAt: "2026-12-08T00:00:00.000Z",
          updatedAt: "2026-12-08T00:00:00.000Z",
        },
      ]);

      const res = await GET(
        new NextRequest(
          "http://localhost/api/admin/pages?q=home&status=PUBLISHED&templateKey=home&page=2&pageSize=10"
        )
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.total).toBe(25);
      expect(json.page).toBe(2);
      expect(json.pageSize).toBe(10);
      expect(json.totalPages).toBe(3);
      expect(json.items).toHaveLength(2);
      expect(json.items[0].isSystemPage).toBe(true);
      expect(json.items[1].isSystemPage).toBe(false);
      expect(json.items[0]).not.toHaveProperty("sections");

      expect(mockPageFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            status: "PUBLISHED",
            template: { key: "home" },
            OR: [
              { title: { contains: "home", mode: "insensitive" } },
              { slug: { contains: "home", mode: "insensitive" } },
            ],
          },
          skip: 10,
          take: 10,
        })
      );
    });

    it("returns totalPages: 0 when total is 0", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockPageCount.mockResolvedValueOnce(0);
      mockPageFindMany.mockResolvedValueOnce([]);

      const res = await GET(new NextRequest("http://localhost/api/admin/pages"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.totalPages).toBe(0);
      expect(json.items).toEqual([]);
    });
  });

  describe("POST /api/admin/pages", () => {
    it("returns 401 when unauthenticated", async () => {
      mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());
      const res = await POST(
        new NextRequest("http://localhost/api/admin/pages", {
          method: "POST",
          body: JSON.stringify({}),
        })
      );
      expect(res.status).toBe(401);
    });

    it("returns 422 for reserved slugs, invalid sections, and #anchor ogImageUrl", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      // Reserved slug
      const reservedRes = await POST(
        new NextRequest("http://localhost/api/admin/pages", {
          method: "POST",
          body: JSON.stringify({
            title: "Pricing Copy",
            slug: "pricing",
            templateId: "tpl-blog",
            sections: VALID_BLOG_SECTIONS,
          }),
        })
      );
      expect(reservedRes.status).toBe(422);
      expect(mockTemplateFindUnique).not.toHaveBeenCalled();

      // #anchor ogImageUrl
      const anchorOgRes = await POST(
        new NextRequest("http://localhost/api/admin/pages", {
          method: "POST",
          body: JSON.stringify({
            title: "Valid Title",
            slug: "summer-promo",
            templateId: "tpl-blog",
            sections: VALID_BLOG_SECTIONS,
            ogImageUrl: "#hero",
          }),
        })
      );
      expect(anchorOgRes.status).toBe(422);

      // Invalid sections for template
      mockTemplateFindUnique.mockResolvedValueOnce({
        id: "tpl-blog",
        key: "blog",
        name: "Blog Index Template",
      });
      const invalidSectionsRes = await POST(
        new NextRequest("http://localhost/api/admin/pages", {
          method: "POST",
          body: JSON.stringify({
            title: "Valid Title",
            slug: "summer-promo",
            templateId: "tpl-blog",
            sections: { hero: { title: "" } },
          }),
        })
      );
      expect(invalidSectionsRes.status).toBe(422);
    });

    it("returns 404 when templateId does not exist", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockTemplateFindUnique.mockResolvedValueOnce(null);

      const res = await POST(
        new NextRequest("http://localhost/api/admin/pages", {
          method: "POST",
          body: JSON.stringify({
            title: "Campaign",
            slug: "summer-campaign",
            templateId: "missing-tpl",
            sections: VALID_BLOG_SECTIONS,
          }),
        })
      );

      expect(res.status).toBe(404);
    });

    it("returns 409 when slug already exists or Prisma throws P2002", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
      mockTemplateFindUnique.mockResolvedValue({
        id: "tpl-blog",
        key: "blog",
        name: "Blog Index Template",
      });

      mockPageFindUnique.mockResolvedValueOnce({ id: "existing-1" });
      const conflictRes = await POST(
        new NextRequest("http://localhost/api/admin/pages", {
          method: "POST",
          body: JSON.stringify({
            title: "Campaign",
            slug: "summer-campaign",
            templateId: "tpl-blog",
            sections: VALID_BLOG_SECTIONS,
          }),
        })
      );
      expect(conflictRes.status).toBe(409);

      mockPageFindUnique.mockResolvedValueOnce(null);
      mockPageCreate.mockRejectedValueOnce({ code: "P2002" });
      const p2002Res = await POST(
        new NextRequest("http://localhost/api/admin/pages", {
          method: "POST",
          body: JSON.stringify({
            title: "Campaign",
            slug: "summer-campaign",
            templateId: "tpl-blog",
            sections: VALID_BLOG_SECTIONS,
          }),
        })
      );
      expect(p2002Res.status).toBe(409);
    });

    it("creates a PUBLISHED page (201), sets publishedAt, normalizes empty SEO fields, and revalidates locale paths", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockTemplateFindUnique.mockResolvedValueOnce({
        id: "tpl-blog",
        key: "blog",
        name: "Blog Index Template",
      });
      mockPageFindUnique.mockResolvedValueOnce(null);

      const createdRecord = {
        id: "pg-new",
        slug: "summer-campaign",
        title: "Summer Campaign",
        status: "PUBLISHED",
        seoTitle: null,
        seoDescription: null,
        ogImageUrl: null,
        publishedAt: new Date("2026-12-08T10:00:00.000Z"),
        templateId: "tpl-blog",
        template: {
          id: "tpl-blog",
          key: "blog",
          name: "Blog Index Template",
        },
        sections: VALID_BLOG_SECTIONS,
      };
      mockPageCreate.mockResolvedValueOnce(createdRecord);

      const res = await POST(
        new NextRequest("http://localhost/api/admin/pages", {
          method: "POST",
          body: JSON.stringify({
            title: "Summer Campaign",
            slug: "Summer-Campaign",
            templateId: "tpl-blog",
            status: "PUBLISHED",
            sections: VALID_BLOG_SECTIONS,
            seoTitle: "",
            seoDescription: "   ",
            ogImageUrl: "",
          }),
        })
      );
      const json = await res.json();

      expect(res.status).toBe(201);
      expect(json.item.isSystemPage).toBe(false);
      expect(mockPageCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            slug: "summer-campaign",
            status: "PUBLISHED",
            seoTitle: null,
            seoDescription: null,
            ogImageUrl: null,
            publishedAt: expect.any(Date),
          }),
        })
      );
      expect(mockRevalidatePublicPagePaths).toHaveBeenCalledWith(
        "summer-campaign"
      );
    });
  });
});
