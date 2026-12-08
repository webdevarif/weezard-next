import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const {
  mockRequireAdminApi,
  mockBlogFindUnique,
  mockBlogUpdate,
  mockBlogDelete,
  mockMediaAssetFindUnique,
  mockRevalidatePublicBlogPaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockBlogFindUnique: vi.fn(),
  mockBlogUpdate: vi.fn(),
  mockBlogDelete: vi.fn(),
  mockMediaAssetFindUnique: vi.fn(),
  mockRevalidatePublicBlogPaths: vi.fn(),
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
    blogPost: {
      findUnique: mockBlogFindUnique,
      update: mockBlogUpdate,
      delete: mockBlogDelete,
    },
    mediaAsset: {
      findUnique: mockMediaAssetFindUnique,
    },
  },
}));

vi.mock("@/lib/cms/blog-revalidate", () => ({
  revalidatePublicBlogPaths: mockRevalidatePublicBlogPaths,
}));

import { DELETE, GET, PATCH } from "./route";

function contextFor(id: string) {
  return { params: Promise.resolve({ id }) };
}

describe("/api/admin/blog/[id] (Spec 0007 AC-3, AC-4, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 JSON on GET, PATCH, and DELETE when unauthenticated", async () => {
    mockRequireAdminApi.mockRejectedValue(new AdminUnauthorizedError());

    const getRes = await GET(
      new NextRequest("http://localhost/api/admin/blog/post-1"),
      contextFor("post-1")
    );
    const patchRes = await PATCH(
      new NextRequest("http://localhost/api/admin/blog/post-1", {
        method: "PATCH",
        body: JSON.stringify({ title: "Updated" }),
      }),
      contextFor("post-1")
    );
    const deleteRes = await DELETE(
      new NextRequest("http://localhost/api/admin/blog/post-1", {
        method: "DELETE",
      }),
      contextFor("post-1")
    );

    expect(getRes.status).toBe(401);
    expect(patchRes.status).toBe(401);
    expect(deleteRes.status).toBe(401);
  });

  describe("GET /api/admin/blog/[id]", () => {
    it("returns 404 when post is missing and 200 with item when found", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockBlogFindUnique.mockResolvedValueOnce(null);
      const missingRes = await GET(
        new NextRequest("http://localhost/api/admin/blog/missing"),
        contextFor("missing")
      );
      expect(missingRes.status).toBe(404);

      mockBlogFindUnique.mockResolvedValueOnce({
        id: "post-1",
        slug: "ppc-guide",
        title: "PPC Guide",
        content: { authorName: "Isha", blocks: [] },
      });
      const okRes = await GET(
        new NextRequest("http://localhost/api/admin/blog/post-1"),
        contextFor("post-1")
      );
      expect(okRes.status).toBe(200);
      await expect(okRes.json()).resolves.toMatchObject({
        item: { id: "post-1", slug: "ppc-guide" },
      });
    });
  });

  describe("PATCH /api/admin/blog/[id]", () => {
    it("rejects unknown fields via .strict() with 422 before querying DB", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      const templateIdRes = await PATCH(
        new NextRequest("http://localhost/api/admin/blog/post-1", {
          method: "PATCH",
          body: JSON.stringify({ templateId: "tpl-1" }),
        }),
        contextFor("post-1")
      );
      expect(templateIdRes.status).toBe(422);

      const unknownFieldRes = await PATCH(
        new NextRequest("http://localhost/api/admin/blog/post-1", {
          method: "PATCH",
          body: JSON.stringify({ extraField: "nope" }),
        }),
        contextFor("post-1")
      );
      expect(unknownFieldRes.status).toBe(422);
      expect(mockBlogFindUnique).not.toHaveBeenCalled();
    });

    it("returns 404 when post is missing or Prisma throws P2025", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockBlogFindUnique.mockResolvedValueOnce(null);
      const missingRes = await PATCH(
        new NextRequest("http://localhost/api/admin/blog/missing", {
          method: "PATCH",
          body: JSON.stringify({ title: "New" }),
        }),
        contextFor("missing")
      );
      expect(missingRes.status).toBe(404);

      mockBlogFindUnique.mockResolvedValueOnce({
        id: "post-1",
        slug: "ppc-guide",
        publishedAt: null,
      });
      mockBlogUpdate.mockRejectedValueOnce({ code: "P2025" });

      const p2025Res = await PATCH(
        new NextRequest("http://localhost/api/admin/blog/post-1", {
          method: "PATCH",
          body: JSON.stringify({ title: "New" }),
        }),
        contextFor("post-1")
      );
      expect(p2025Res.status).toBe(404);
    });

    it("returns 422 for reserved slug, missing coverImageId, and P2003; returns 409 for duplicate slug and P2002", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      // Reserved slug rename
      mockBlogFindUnique.mockResolvedValueOnce({
        id: "post-1",
        slug: "ppc-guide",
        publishedAt: null,
      });
      const reservedRes = await PATCH(
        new NextRequest("http://localhost/api/admin/blog/post-1", {
          method: "PATCH",
          body: JSON.stringify({ slug: "edit" }),
        }),
        contextFor("post-1")
      );
      expect(reservedRes.status).toBe(422);

      // Missing coverImageId
      mockBlogFindUnique.mockResolvedValueOnce({
        id: "post-1",
        slug: "ppc-guide",
        publishedAt: null,
      });
      mockMediaAssetFindUnique.mockResolvedValueOnce(null);
      const missingMediaRes = await PATCH(
        new NextRequest("http://localhost/api/admin/blog/post-1", {
          method: "PATCH",
          body: JSON.stringify({ coverImageId: "missing-media" }),
        }),
        contextFor("post-1")
      );
      expect(missingMediaRes.status).toBe(422);

      // Duplicate slug conflict
      mockBlogFindUnique
        .mockResolvedValueOnce({
          id: "post-1",
          slug: "ppc-guide",
          publishedAt: null,
        })
        .mockResolvedValueOnce({ id: "post-2" });
      const conflictRes = await PATCH(
        new NextRequest("http://localhost/api/admin/blog/post-1", {
          method: "PATCH",
          body: JSON.stringify({ slug: "taken-slug" }),
        }),
        contextFor("post-1")
      );
      expect(conflictRes.status).toBe(409);

      // P2002 on update
      mockBlogFindUnique
        .mockResolvedValueOnce({
          id: "post-1",
          slug: "ppc-guide",
          publishedAt: null,
        })
        .mockResolvedValueOnce(null);
      mockBlogUpdate.mockRejectedValueOnce({ code: "P2002" });
      const p2002Res = await PATCH(
        new NextRequest("http://localhost/api/admin/blog/post-1", {
          method: "PATCH",
          body: JSON.stringify({ slug: "race-slug" }),
        }),
        contextFor("post-1")
      );
      expect(p2002Res.status).toBe(409);

      // P2003 on update
      mockBlogFindUnique.mockResolvedValueOnce({
        id: "post-1",
        slug: "ppc-guide",
        publishedAt: null,
      });
      mockMediaAssetFindUnique.mockResolvedValueOnce({ id: "media-1" });
      mockBlogUpdate.mockRejectedValueOnce({ code: "P2003" });
      const p2003Res = await PATCH(
        new NextRequest("http://localhost/api/admin/blog/post-1", {
          method: "PATCH",
          body: JSON.stringify({ coverImageId: "media-1" }),
        }),
        contextFor("post-1")
      );
      expect(p2003Res.status).toBe(422);
    });

    it("auto-sets publishedAt when transitioning to PUBLISHED from null, preserves publishedAt when unpublishing to DRAFT, and revalidates old & new slugs on rename", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      // Transition DRAFT (publishedAt: null) -> PUBLISHED
      mockBlogFindUnique.mockResolvedValueOnce({
        id: "post-1",
        slug: "old-slug",
        publishedAt: null,
      });
      mockBlogUpdate.mockResolvedValueOnce({
        id: "post-1",
        slug: "old-slug",
        status: "PUBLISHED",
        publishedAt: "2026-12-08T10:00:00.000Z",
      });

      const publishRes = await PATCH(
        new NextRequest("http://localhost/api/admin/blog/post-1", {
          method: "PATCH",
          body: JSON.stringify({ status: "PUBLISHED", coverImageId: "" }),
        }),
        contextFor("post-1")
      );
      expect(publishRes.status).toBe(200);
      const publishData = mockBlogUpdate.mock.calls[0][0].data;
      expect(publishData.status).toBe("PUBLISHED");
      expect(publishData.publishedAt).toBeInstanceOf(Date);
      expect(publishData.coverImageId).toBeNull();
      expect(mockRevalidatePublicBlogPaths).toHaveBeenCalledWith("old-slug");

      // Unpublish PUBLISHED -> DRAFT (preserves existing publishedAt by omitting it) + rename slug
      vi.clearAllMocks();
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
      mockBlogFindUnique
        .mockResolvedValueOnce({
          id: "post-1",
          slug: "old-slug",
          publishedAt: new Date("2026-12-01T00:00:00.000Z"),
        })
        .mockResolvedValueOnce(null);
      mockBlogUpdate.mockResolvedValueOnce({
        id: "post-1",
        slug: "new-slug",
        status: "DRAFT",
        publishedAt: "2026-12-01T00:00:00.000Z",
      });

      const unpublishRenameRes = await PATCH(
        new NextRequest("http://localhost/api/admin/blog/post-1", {
          method: "PATCH",
          body: JSON.stringify({ status: "DRAFT", slug: "new-slug" }),
        }),
        contextFor("post-1")
      );
      expect(unpublishRenameRes.status).toBe(200);
      const unpublishData = mockBlogUpdate.mock.calls[0][0].data;
      expect(unpublishData.status).toBe("DRAFT");
      expect(unpublishData.slug).toBe("new-slug");
      expect(unpublishData).not.toHaveProperty("publishedAt");
      expect(mockRevalidatePublicBlogPaths).toHaveBeenCalledWith("new-slug");
      expect(mockRevalidatePublicBlogPaths).toHaveBeenCalledWith("old-slug");
    });
  });

  describe("DELETE /api/admin/blog/[id]", () => {
    it("returns 404 when post is missing or Prisma throws P2025", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockBlogFindUnique.mockResolvedValueOnce(null);
      const missingRes = await DELETE(
        new NextRequest("http://localhost/api/admin/blog/missing", {
          method: "DELETE",
        }),
        contextFor("missing")
      );
      expect(missingRes.status).toBe(404);
      expect(mockBlogDelete).not.toHaveBeenCalled();

      mockBlogFindUnique.mockResolvedValueOnce({
        id: "post-1",
        slug: "ppc-guide",
      });
      mockBlogDelete.mockRejectedValueOnce({ code: "P2025" });
      const p2025Res = await DELETE(
        new NextRequest("http://localhost/api/admin/blog/post-1", {
          method: "DELETE",
        }),
        contextFor("post-1")
      );
      expect(p2025Res.status).toBe(404);
    });

    it("deletes post (200) and revalidates public + admin blog paths", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
      mockBlogFindUnique.mockResolvedValueOnce({
        id: "post-1",
        slug: "ppc-guide",
      });
      mockBlogDelete.mockResolvedValueOnce({ id: "post-1" });

      const res = await DELETE(
        new NextRequest("http://localhost/api/admin/blog/post-1", {
          method: "DELETE",
        }),
        contextFor("post-1")
      );

      expect(res.status).toBe(200);
      await expect(res.json()).resolves.toEqual({ deleted: true, id: "post-1" });
      expect(mockBlogDelete).toHaveBeenCalledWith({ where: { id: "post-1" } });
      expect(mockRevalidatePublicBlogPaths).toHaveBeenCalledWith("ppc-guide");
    });
  });
});
