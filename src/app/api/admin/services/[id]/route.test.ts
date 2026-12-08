import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";
import { SEED_SERVICES } from "@/lib/seed-data/services";

const {
  mockRequireAdminApi,
  mockServiceFindUnique,
  mockServiceUpdate,
  mockServiceDelete,
  mockMediaAssetFindUnique,
  mockRevalidatePublicServicePaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockServiceFindUnique: vi.fn(),
  mockServiceUpdate: vi.fn(),
  mockServiceDelete: vi.fn(),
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
      findUnique: mockServiceFindUnique,
      update: mockServiceUpdate,
      delete: mockServiceDelete,
    },
    mediaAsset: {
      findUnique: mockMediaAssetFindUnique,
    },
  },
}));

vi.mock("@/lib/cms/service-revalidate", () => ({
  revalidatePublicServicePaths: mockRevalidatePublicServicePaths,
}));

import { DELETE, GET, PATCH } from "./route";

const VALID_WEB_DEV_SECTIONS = SEED_SERVICES.find(
  (s) => s.slug === "web-development"
)!.sections;

function contextFor(id: string) {
  return { params: Promise.resolve({ id }) };
}

describe("/api/admin/services/[id] (Spec 0006 AC-3, AC-4, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 on GET, PATCH, and DELETE when unauthenticated", async () => {
    mockRequireAdminApi.mockRejectedValue(new AdminUnauthorizedError());

    const getRes = await GET(
      new NextRequest("http://localhost/api/admin/services/svc-1"),
      contextFor("svc-1")
    );
    const patchRes = await PATCH(
      new NextRequest("http://localhost/api/admin/services/svc-1", {
        method: "PATCH",
        body: JSON.stringify({ title: "Updated" }),
      }),
      contextFor("svc-1")
    );
    const deleteRes = await DELETE(
      new NextRequest("http://localhost/api/admin/services/svc-1", {
        method: "DELETE",
      }),
      contextFor("svc-1")
    );

    expect(getRes.status).toBe(401);
    expect(patchRes.status).toBe(401);
    expect(deleteRes.status).toBe(401);
  });

  describe("GET /api/admin/services/[id]", () => {
    it("returns 404 when service is missing and 200 with isSystemService when found", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockServiceFindUnique.mockResolvedValueOnce(null);
      const missingRes = await GET(
        new NextRequest("http://localhost/api/admin/services/missing"),
        contextFor("missing")
      );
      expect(missingRes.status).toBe(404);

      mockServiceFindUnique.mockResolvedValueOnce({
        id: "svc-design",
        slug: "web-design",
        title: "Web Design",
        shortDescription: "Custom UI/UX",
        status: "PUBLISHED",
        sortOrder: 0,
        templateId: "tpl-design",
        template: {
          id: "tpl-design",
          key: "web-design",
          name: "Web Design Template",
        },
        heroImage: null,
        sections: {},
      });
      const okRes = await GET(
        new NextRequest("http://localhost/api/admin/services/svc-design"),
        contextFor("svc-design")
      );
      const json = await okRes.json();

      expect(okRes.status).toBe(200);
      expect(json.item.isSystemService).toBe(true);
    });
  });

  describe("PATCH /api/admin/services/[id]", () => {
    it("rejects templateId mutation with 422 before hitting DB", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });

      const res = await PATCH(
        new NextRequest("http://localhost/api/admin/services/svc-1", {
          method: "PATCH",
          body: JSON.stringify({ templateId: "tpl-other" }),
        }),
        contextFor("svc-1")
      );

      expect(res.status).toBe(422);
      expect(mockServiceFindUnique).not.toHaveBeenCalled();
    });

    it("returns 404 when target service is missing or Prisma throws P2025", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockServiceFindUnique.mockResolvedValueOnce(null);
      const missingRes = await PATCH(
        new NextRequest("http://localhost/api/admin/services/missing", {
          method: "PATCH",
          body: JSON.stringify({ title: "Updated" }),
        }),
        contextFor("missing")
      );
      expect(missingRes.status).toBe(404);

      mockServiceFindUnique.mockResolvedValueOnce({
        id: "svc-custom",
        slug: "technical-seo",
        title: "Technical SEO",
        status: "DRAFT",
        template: {
          id: "tpl-dev",
          key: "web-development",
          name: "Web Development Template",
        },
      });
      mockServiceUpdate.mockRejectedValueOnce({ code: "P2025" });

      const p2025Res = await PATCH(
        new NextRequest("http://localhost/api/admin/services/svc-custom", {
          method: "PATCH",
          body: JSON.stringify({ title: "Updated" }),
        }),
        contextFor("svc-custom")
      );
      expect(p2025Res.status).toBe(404);
    });

    it("rejects system slug rename, reserved slug rename, unknown heroImageId, P2003, and invalid sections with 422", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      // System service slug rename
      mockServiceFindUnique.mockResolvedValueOnce({
        id: "svc-design",
        slug: "web-design",
        template: {
          id: "tpl-design",
          key: "web-design",
          name: "Web Design Template",
        },
      });
      const systemRenameRes = await PATCH(
        new NextRequest("http://localhost/api/admin/services/svc-design", {
          method: "PATCH",
          body: JSON.stringify({ slug: "custom-design" }),
        }),
        contextFor("svc-design")
      );
      expect(systemRenameRes.status).toBe(422);
      expect(mockServiceUpdate).not.toHaveBeenCalled();

      // Custom service -> reserved slug
      mockServiceFindUnique.mockResolvedValueOnce({
        id: "svc-custom",
        slug: "technical-seo",
        template: {
          id: "tpl-dev",
          key: "web-development",
          name: "Web Development Template",
        },
      });
      const reservedRes = await PATCH(
        new NextRequest("http://localhost/api/admin/services/svc-custom", {
          method: "PATCH",
          body: JSON.stringify({ slug: "website-development" }),
        }),
        contextFor("svc-custom")
      );
      expect(reservedRes.status).toBe(422);

      // Unknown heroImageId
      mockServiceFindUnique.mockResolvedValueOnce({
        id: "svc-custom",
        slug: "technical-seo",
        template: {
          id: "tpl-dev",
          key: "web-development",
          name: "Web Development Template",
        },
      });
      mockMediaAssetFindUnique.mockResolvedValueOnce(null);
      const missingHeroRes = await PATCH(
        new NextRequest("http://localhost/api/admin/services/svc-custom", {
          method: "PATCH",
          body: JSON.stringify({ heroImageId: "missing-asset" }),
        }),
        contextFor("svc-custom")
      );
      expect(missingHeroRes.status).toBe(422);

      // Invalid sections
      mockServiceFindUnique.mockResolvedValueOnce({
        id: "svc-custom",
        slug: "technical-seo",
        template: {
          id: "tpl-dev",
          key: "web-development",
          name: "Web Development Template",
        },
      });
      const invalidSectionsRes = await PATCH(
        new NextRequest("http://localhost/api/admin/services/svc-custom", {
          method: "PATCH",
          body: JSON.stringify({ sections: { hero: { title: "" } } }),
        }),
        contextFor("svc-custom")
      );
      expect(invalidSectionsRes.status).toBe(422);

      // Prisma P2003
      mockServiceFindUnique.mockResolvedValueOnce({
        id: "svc-custom",
        slug: "technical-seo",
        template: {
          id: "tpl-dev",
          key: "web-development",
          name: "Web Development Template",
        },
      });
      mockMediaAssetFindUnique.mockResolvedValueOnce({ id: "media-1" });
      mockServiceUpdate.mockRejectedValueOnce({ code: "P2003" });
      const p2003Res = await PATCH(
        new NextRequest("http://localhost/api/admin/services/svc-custom", {
          method: "PATCH",
          body: JSON.stringify({ heroImageId: "media-1" }),
        }),
        contextFor("svc-custom")
      );
      expect(p2003Res.status).toBe(422);
    });

    it("rejects duplicate slug with 409 on conflict or P2002", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockServiceFindUnique
        .mockResolvedValueOnce({
          id: "svc-custom",
          slug: "technical-seo",
          template: {
            id: "tpl-dev",
            key: "web-development",
            name: "Web Development Template",
          },
        })
        .mockResolvedValueOnce({ id: "other-svc" });

      const conflictRes = await PATCH(
        new NextRequest("http://localhost/api/admin/services/svc-custom", {
          method: "PATCH",
          body: JSON.stringify({ slug: "taken-slug" }),
        }),
        contextFor("svc-custom")
      );
      expect(conflictRes.status).toBe(409);

      mockServiceFindUnique
        .mockResolvedValueOnce({
          id: "svc-custom",
          slug: "technical-seo",
          template: {
            id: "tpl-dev",
            key: "web-development",
            name: "Web Development Template",
          },
        })
        .mockResolvedValueOnce(null);
      mockServiceUpdate.mockRejectedValueOnce({ code: "P2002" });

      const p2002Res = await PATCH(
        new NextRequest("http://localhost/api/admin/services/svc-custom", {
          method: "PATCH",
          body: JSON.stringify({ slug: "new-slug" }),
        }),
        contextFor("svc-custom")
      );
      expect(p2002Res.status).toBe(409);
    });

    it("updates partial fields without defaulting status/sortOrder, normalizes '' -> null, and revalidates old & new slugs on rename", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      // Partial update omitting status and sortOrder
      mockServiceFindUnique.mockResolvedValueOnce({
        id: "svc-design",
        slug: "web-design",
        template: {
          id: "tpl-design",
          key: "web-design",
          name: "Web Design Template",
        },
      });
      mockServiceUpdate.mockResolvedValueOnce({
        id: "svc-design",
        slug: "web-design",
        title: "Web Design Updated",
        status: "PUBLISHED",
        sortOrder: 0,
        heroImageId: null,
        template: {
          id: "tpl-design",
          key: "web-design",
          name: "Web Design Template",
        },
        heroImage: null,
        sections: {},
      });

      const partialRes = await PATCH(
        new NextRequest("http://localhost/api/admin/services/svc-design", {
          method: "PATCH",
          body: JSON.stringify({
            title: "Web Design Updated",
            heroImageId: "",
          }),
        }),
        contextFor("svc-design")
      );
      expect(partialRes.status).toBe(200);
      const partialUpdateData = mockServiceUpdate.mock.calls[0][0].data;
      expect(partialUpdateData).toEqual({
        title: "Web Design Updated",
        heroImageId: null,
      });
      expect(partialUpdateData).not.toHaveProperty("status");
      expect(partialUpdateData).not.toHaveProperty("sortOrder");

      // Rename custom service slug -> revalidates both old and new slugs
      vi.clearAllMocks();
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockServiceFindUnique
        .mockResolvedValueOnce({
          id: "svc-custom",
          slug: "old-seo",
          template: {
            id: "tpl-dev",
            key: "web-development",
            name: "Web Development Template",
          },
        })
        .mockResolvedValueOnce(null);
      mockServiceUpdate.mockResolvedValueOnce({
        id: "svc-custom",
        slug: "new-seo",
        title: "New SEO",
        status: "PUBLISHED",
        sortOrder: 4,
        template: {
          id: "tpl-dev",
          key: "web-development",
          name: "Web Development Template",
        },
        heroImage: null,
        sections: VALID_WEB_DEV_SECTIONS,
      });

      const renameRes = await PATCH(
        new NextRequest("http://localhost/api/admin/services/svc-custom", {
          method: "PATCH",
          body: JSON.stringify({
            slug: "new-seo",
            sections: VALID_WEB_DEV_SECTIONS,
          }),
        }),
        contextFor("svc-custom")
      );
      expect(renameRes.status).toBe(200);
      expect(mockRevalidatePublicServicePaths).toHaveBeenCalledWith("new-seo");
      expect(mockRevalidatePublicServicePaths).toHaveBeenCalledWith("old-seo");
    });
  });

  describe("DELETE /api/admin/services/[id]", () => {
    it("returns 404 when service is missing or Prisma throws P2025", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockServiceFindUnique.mockResolvedValueOnce(null);
      const missingRes = await DELETE(
        new NextRequest("http://localhost/api/admin/services/missing", {
          method: "DELETE",
        }),
        contextFor("missing")
      );
      expect(missingRes.status).toBe(404);
      expect(mockServiceDelete).not.toHaveBeenCalled();

      mockServiceFindUnique.mockResolvedValueOnce({
        id: "svc-custom",
        slug: "technical-seo",
      });
      mockServiceDelete.mockRejectedValueOnce({ code: "P2025" });
      const p2025Res = await DELETE(
        new NextRequest("http://localhost/api/admin/services/svc-custom", {
          method: "DELETE",
        }),
        contextFor("svc-custom")
      );
      expect(p2025Res.status).toBe(404);
    });

    it("returns 409 Conflict when attempting to delete a seeded system service", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockServiceFindUnique.mockResolvedValueOnce({
        id: "svc-dm",
        slug: "digital-marketing",
      });

      const res = await DELETE(
        new NextRequest("http://localhost/api/admin/services/svc-dm", {
          method: "DELETE",
        }),
        contextFor("svc-dm")
      );

      expect(res.status).toBe(409);
      expect(mockServiceDelete).not.toHaveBeenCalled();
      expect(mockRevalidatePublicServicePaths).not.toHaveBeenCalled();
    });

    it("deletes a custom service (200) and revalidates its public locale paths", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockServiceFindUnique.mockResolvedValueOnce({
        id: "svc-custom",
        slug: "technical-seo",
      });
      mockServiceDelete.mockResolvedValueOnce({ id: "svc-custom" });

      const res = await DELETE(
        new NextRequest("http://localhost/api/admin/services/svc-custom", {
          method: "DELETE",
        }),
        contextFor("svc-custom")
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json).toEqual({ deleted: true, id: "svc-custom" });
      expect(mockServiceDelete).toHaveBeenCalledWith({
        where: { id: "svc-custom" },
      });
      expect(mockRevalidatePublicServicePaths).toHaveBeenCalledWith(
        "technical-seo"
      );
    });
  });
});
