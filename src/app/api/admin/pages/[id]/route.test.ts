import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";
import { SEED_PAGES } from "@/lib/seed-data/pages";

const {
  mockRequireAdminApi,
  mockFindUnique,
  mockUpdate,
  mockDelete,
  mockRevalidatePublicPagePaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockFindUnique: vi.fn(),
  mockUpdate: vi.fn(),
  mockDelete: vi.fn(),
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
      findUnique: mockFindUnique,
      update: mockUpdate,
      delete: mockDelete,
    },
  },
}));

vi.mock("@/lib/cms/page-revalidate", () => ({
  revalidatePublicPagePaths: mockRevalidatePublicPagePaths,
}));

import { DELETE, GET, PATCH } from "./route";

const VALID_BLOG_SECTIONS = SEED_PAGES.find((p) => p.slug === "blog")!.sections;

function contextFor(id: string) {
  return { params: Promise.resolve({ id }) };
}

describe("/api/admin/pages/[id] (Spec 0005 AC-3, AC-4, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 on GET, PATCH, and DELETE when unauthenticated", async () => {
    mockRequireAdminApi.mockRejectedValue(new AdminUnauthorizedError());

    const getRes = await GET(
      new NextRequest("http://localhost/api/admin/pages/pg-1"),
      contextFor("pg-1")
    );
    const patchRes = await PATCH(
      new NextRequest("http://localhost/api/admin/pages/pg-1", {
        method: "PATCH",
        body: JSON.stringify({ title: "New" }),
      }),
      contextFor("pg-1")
    );
    const deleteRes = await DELETE(
      new NextRequest("http://localhost/api/admin/pages/pg-1", {
        method: "DELETE",
      }),
      contextFor("pg-1")
    );

    expect(getRes.status).toBe(401);
    expect(patchRes.status).toBe(401);
    expect(deleteRes.status).toBe(401);
  });

  describe("GET /api/admin/pages/[id]", () => {
    it("returns 404 when page does not exist and 200 with isSystemPage when found", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockFindUnique.mockResolvedValueOnce(null);
      const missingRes = await GET(
        new NextRequest("http://localhost/api/admin/pages/missing"),
        contextFor("missing")
      );
      expect(missingRes.status).toBe(404);

      mockFindUnique.mockResolvedValueOnce({
        id: "pg-about",
        slug: "about-us",
        title: "About Us",
        status: "PUBLISHED",
        templateId: "tpl-about",
        template: { id: "tpl-about", key: "about-us", name: "About Us" },
        sections: {},
      });
      const okRes = await GET(
        new NextRequest("http://localhost/api/admin/pages/pg-about"),
        contextFor("pg-about")
      );
      const json = await okRes.json();

      expect(okRes.status).toBe(200);
      expect(json.item.isSystemPage).toBe(true);
    });
  });

  describe("PATCH /api/admin/pages/[id]", () => {
    it("rejects templateId mutation with 422 before hitting DB", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });

      const res = await PATCH(
        new NextRequest("http://localhost/api/admin/pages/pg-1", {
          method: "PATCH",
          body: JSON.stringify({ templateId: "tpl-other" }),
        }),
        contextFor("pg-1")
      );

      expect(res.status).toBe(422);
      expect(mockFindUnique).not.toHaveBeenCalled();
    });

    it("returns 404 when target page does not exist", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockFindUnique.mockResolvedValueOnce(null);

      const res = await PATCH(
        new NextRequest("http://localhost/api/admin/pages/missing", {
          method: "PATCH",
          body: JSON.stringify({ title: "Updated" }),
        }),
        contextFor("missing")
      );

      expect(res.status).toBe(404);
    });

    it("rejects renaming a seeded system page slug or renaming to a reserved slug with 422", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockFindUnique.mockResolvedValueOnce({
        id: "pg-home",
        slug: "home",
        title: "Home",
        status: "PUBLISHED",
        publishedAt: new Date("2026-12-01T00:00:00.000Z"),
        template: { id: "tpl-home", key: "home", name: "Home Page Template" },
      });
      const systemRenameRes = await PATCH(
        new NextRequest("http://localhost/api/admin/pages/pg-home", {
          method: "PATCH",
          body: JSON.stringify({ slug: "new-home" }),
        }),
        contextFor("pg-home")
      );
      expect(systemRenameRes.status).toBe(422);
      expect(mockUpdate).not.toHaveBeenCalled();

      mockFindUnique.mockResolvedValueOnce({
        id: "pg-custom",
        slug: "summer-promo",
        title: "Summer Promo",
        status: "DRAFT",
        publishedAt: null,
        template: { id: "tpl-blog", key: "blog", name: "Blog Index Template" },
      });
      const reservedRenameRes = await PATCH(
        new NextRequest("http://localhost/api/admin/pages/pg-custom", {
          method: "PATCH",
          body: JSON.stringify({ slug: "admin" }),
        }),
        contextFor("pg-custom")
      );
      expect(reservedRenameRes.status).toBe(422);
      expect(mockUpdate).not.toHaveBeenCalled();
    });

    it("rejects invalid template sections with 422 and duplicate slugs with 409", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockFindUnique.mockResolvedValueOnce({
        id: "pg-custom",
        slug: "summer-promo",
        title: "Summer Promo",
        status: "DRAFT",
        publishedAt: null,
        template: { id: "tpl-blog", key: "blog", name: "Blog Index Template" },
      });
      const badSectionsRes = await PATCH(
        new NextRequest("http://localhost/api/admin/pages/pg-custom", {
          method: "PATCH",
          body: JSON.stringify({ sections: { hero: { title: "" } } }),
        }),
        contextFor("pg-custom")
      );
      expect(badSectionsRes.status).toBe(422);

      // Duplicate slug check
      mockFindUnique
        .mockResolvedValueOnce({
          id: "pg-custom",
          slug: "summer-promo",
          title: "Summer Promo",
          status: "DRAFT",
          publishedAt: null,
          template: { id: "tpl-blog", key: "blog", name: "Blog Index Template" },
        })
        .mockResolvedValueOnce({ id: "other-page-id" });

      const duplicateRes = await PATCH(
        new NextRequest("http://localhost/api/admin/pages/pg-custom", {
          method: "PATCH",
          body: JSON.stringify({ slug: "taken-slug" }),
        }),
        contextFor("pg-custom")
      );
      expect(duplicateRes.status).toBe(409);
    });

    it("sets publishedAt when transitioning from DRAFT to PUBLISHED and revalidates both old and new slugs on rename", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockFindUnique
        .mockResolvedValueOnce({
          id: "pg-custom",
          slug: "old-promo",
          title: "Old Promo",
          status: "DRAFT",
          publishedAt: null,
          template: { id: "tpl-blog", key: "blog", name: "Blog Index Template" },
        })
        .mockResolvedValueOnce(null);

      mockUpdate.mockResolvedValueOnce({
        id: "pg-custom",
        slug: "new-promo",
        title: "New Promo",
        status: "PUBLISHED",
        publishedAt: new Date("2026-12-08T12:00:00.000Z"),
        templateId: "tpl-blog",
        template: { id: "tpl-blog", key: "blog", name: "Blog Index Template" },
        sections: VALID_BLOG_SECTIONS,
      });

      const res = await PATCH(
        new NextRequest("http://localhost/api/admin/pages/pg-custom", {
          method: "PATCH",
          body: JSON.stringify({
            title: "New Promo",
            slug: "new-promo",
            status: "PUBLISHED",
            sections: VALID_BLOG_SECTIONS,
          }),
        }),
        contextFor("pg-custom")
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.item.slug).toBe("new-promo");
      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "pg-custom" },
          data: expect.objectContaining({
            title: "New Promo",
            slug: "new-promo",
            status: "PUBLISHED",
            publishedAt: expect.any(Date),
          }),
        })
      );
      expect(mockRevalidatePublicPagePaths).toHaveBeenCalledWith("new-promo");
      expect(mockRevalidatePublicPagePaths).toHaveBeenCalledWith("old-promo");
    });

    it("preserves existing publishedAt when already published and omits status if not provided", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockFindUnique.mockResolvedValueOnce({
        id: "pg-home",
        slug: "home",
        title: "Home",
        status: "PUBLISHED",
        publishedAt: new Date("2026-12-01T00:00:00.000Z"),
        template: { id: "tpl-home", key: "home", name: "Home Page Template" },
      });
      mockUpdate.mockResolvedValueOnce({
        id: "pg-home",
        slug: "home",
        title: "Home Updated",
        status: "PUBLISHED",
        publishedAt: new Date("2026-12-01T00:00:00.000Z"),
        templateId: "tpl-home",
        template: { id: "tpl-home", key: "home", name: "Home Page Template" },
        sections: {},
      });

      const res = await PATCH(
        new NextRequest("http://localhost/api/admin/pages/pg-home", {
          method: "PATCH",
          body: JSON.stringify({ title: "Home Updated" }),
        }),
        contextFor("pg-home")
      );

      expect(res.status).toBe(200);
      const updateArg = mockUpdate.mock.calls[0][0];
      expect(updateArg.data).toEqual({ title: "Home Updated" });
      expect(updateArg.data).not.toHaveProperty("status");
      expect(updateArg.data).not.toHaveProperty("publishedAt");
    });
  });

  describe("DELETE /api/admin/pages/[id]", () => {
    it("returns 404 when page is missing", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockFindUnique.mockResolvedValueOnce(null);

      const res = await DELETE(
        new NextRequest("http://localhost/api/admin/pages/missing", {
          method: "DELETE",
        }),
        contextFor("missing")
      );

      expect(res.status).toBe(404);
      expect(mockDelete).not.toHaveBeenCalled();
    });

    it("returns 409 Conflict when attempting to delete a seeded system page", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockFindUnique.mockResolvedValueOnce({ id: "pg-pricing", slug: "pricing" });

      const res = await DELETE(
        new NextRequest("http://localhost/api/admin/pages/pg-pricing", {
          method: "DELETE",
        }),
        contextFor("pg-pricing")
      );

      expect(res.status).toBe(409);
      expect(mockDelete).not.toHaveBeenCalled();
      expect(mockRevalidatePublicPagePaths).not.toHaveBeenCalled();
    });

    it("deletes a custom page (200) and revalidates its public locale paths", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockFindUnique.mockResolvedValueOnce({
        id: "pg-custom",
        slug: "summer-promo",
      });
      mockDelete.mockResolvedValueOnce({ id: "pg-custom" });

      const res = await DELETE(
        new NextRequest("http://localhost/api/admin/pages/pg-custom", {
          method: "DELETE",
        }),
        contextFor("pg-custom")
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json).toEqual({ deleted: true, id: "pg-custom" });
      expect(mockDelete).toHaveBeenCalledWith({ where: { id: "pg-custom" } });
      expect(mockRevalidatePublicPagePaths).toHaveBeenCalledWith(
        "summer-promo"
      );
    });
  });
});
