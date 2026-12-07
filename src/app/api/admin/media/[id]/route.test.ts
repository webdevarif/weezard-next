import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const {
  mockRequireAdminApi,
  mockFindUnique,
  mockUpdate,
  mockDelete,
  mockCountRefs,
  mockGetCloudinary,
  mockDestroyCloudinary,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockFindUnique: vi.fn(),
  mockUpdate: vi.fn(),
  mockDelete: vi.fn(),
  mockCountRefs: vi.fn(),
  mockGetCloudinary: vi.fn(),
  mockDestroyCloudinary: vi.fn(),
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
    mediaAsset: {
      findUnique: mockFindUnique,
      update: mockUpdate,
      delete: mockDelete,
    },
  },
}));

vi.mock("@/lib/media/references", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/media/references")>();
  return {
    ...actual,
    countMediaAssetReferences: mockCountRefs,
  };
});

vi.mock("@/lib/media/cloudinary", () => ({
  getConfiguredCloudinary: mockGetCloudinary,
  destroyCloudinaryAsset: mockDestroyCloudinary,
}));

import { DELETE, PATCH } from "./route";

const routeContext = { params: Promise.resolve({ id: "asset-1" }) };

describe("PATCH and DELETE /api/admin/media/[id]", () => {
  beforeEach(() => {
    mockRequireAdminApi.mockReset();
    mockFindUnique.mockReset();
    mockUpdate.mockReset();
    mockDelete.mockReset();
    mockCountRefs.mockReset();
    mockGetCloudinary.mockReset();
    mockDestroyCloudinary.mockReset();
  });

  it("returns 401 on PATCH and DELETE when unauthenticated (AC-5)", async () => {
    mockRequireAdminApi.mockRejectedValue(new AdminUnauthorizedError());

    const patchRes = await PATCH(
      new NextRequest("http://localhost/api/admin/media/asset-1", {
        method: "PATCH",
        body: JSON.stringify({ altText: "New alt" }),
      }),
      routeContext
    );
    const deleteRes = await DELETE(
      new NextRequest("http://localhost/api/admin/media/asset-1", {
        method: "DELETE",
      }),
      routeContext
    );

    expect(patchRes.status).toBe(401);
    expect(deleteRes.status).toBe(401);
  });

  it("updates altText and folder in PostgreSQL only on PATCH (AC-4)", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockFindUnique.mockResolvedValueOnce({ id: "asset-1", publicId: "weezard/general/a" });
    mockUpdate.mockResolvedValueOnce({
      id: "asset-1",
      publicId: "weezard/general/a",
      altText: "Updated alt",
      folder: "portfolio",
    });

    const res = await PATCH(
      new NextRequest("http://localhost/api/admin/media/asset-1", {
        method: "PATCH",
        body: JSON.stringify({ altText: "Updated alt", folder: "portfolio" }),
      }),
      routeContext
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.item.altText).toBe("Updated alt");
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "asset-1" },
      data: { altText: "Updated alt", folder: "portfolio" },
    });
  });

  it("returns 409 Conflict with usedIn counts when asset is referenced (AC-6)", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockFindUnique.mockResolvedValueOnce({
      id: "asset-1",
      publicId: "weezard/blog/cover-1",
      url: "http://res.cloudinary.com/demo/cover.png",
      secureUrl: "https://res.cloudinary.com/demo/cover.png",
    });
    mockCountRefs.mockResolvedValueOnce({
      services: 0,
      blogPosts: 2,
      portfolioItems: 0,
      portfolioGallery: 1,
    });

    const res = await DELETE(
      new NextRequest("http://localhost/api/admin/media/asset-1", {
        method: "DELETE",
      }),
      routeContext
    );
    const json = await res.json();

    expect(res.status).toBe(409);
    expect(json.usedIn).toEqual({
      services: 0,
      blogPosts: 2,
      portfolioItems: 0,
      portfolioGallery: 1,
    });
    expect(mockDelete).not.toHaveBeenCalled();
    expect(mockDestroyCloudinary).not.toHaveBeenCalled();
  });

  it("deletes DB row first and skips Cloudinary destroy for /seed-assets/ records (AC-6)", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockFindUnique.mockResolvedValueOnce({
      id: "seed-1",
      publicId: "seed/hero",
      url: "/seed-assets/home/hero.png",
      secureUrl: "/seed-assets/home/hero.png",
    });
    mockCountRefs.mockResolvedValueOnce({
      services: 0,
      blogPosts: 0,
      portfolioItems: 0,
      portfolioGallery: 0,
    });
    mockDelete.mockResolvedValueOnce({ id: "seed-1" });

    const res = await DELETE(
      new NextRequest("http://localhost/api/admin/media/seed-1", {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: "seed-1" }) }
    );

    expect(res.status).toBe(200);
    expect(mockDelete).toHaveBeenCalledWith({ where: { id: "seed-1" } });
    expect(mockDestroyCloudinary).not.toHaveBeenCalled();
  });

  it("returns 404 when deleting a missing asset and destroys Cloudinary on non-seed delete (AC-6)", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
    mockFindUnique.mockResolvedValueOnce(null);

    const missingRes = await DELETE(
      new NextRequest("http://localhost/api/admin/media/missing", {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: "missing" }) }
    );
    expect(missingRes.status).toBe(404);

    mockFindUnique.mockResolvedValueOnce({
      id: "cld-1",
      publicId: "weezard/blog/hero-1234abcd",
      url: "https://res.cloudinary.com/demo/image/upload/hero.png",
      secureUrl: "https://res.cloudinary.com/demo/image/upload/hero.png",
    });
    mockCountRefs.mockResolvedValueOnce({
      services: 0,
      blogPosts: 0,
      portfolioItems: 0,
      portfolioGallery: 0,
    });
    mockDelete.mockResolvedValueOnce({ id: "cld-1" });
    mockDestroyCloudinary.mockResolvedValueOnce(undefined);

    const okRes = await DELETE(
      new NextRequest("http://localhost/api/admin/media/cld-1", {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: "cld-1" }) }
    );
    expect(okRes.status).toBe(200);
    expect(mockDestroyCloudinary).toHaveBeenCalledWith(
      "weezard/blog/hero-1234abcd"
    );
  });
});
