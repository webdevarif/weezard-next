import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const { mockRequireAdminApi, mockCount, mockFindMany } = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockCount: vi.fn(),
  mockFindMany: vi.fn(),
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
      count: mockCount,
      findMany: mockFindMany,
    },
  },
}));

import { GET } from "./route";

describe("GET /api/admin/media", () => {
  beforeEach(() => {
    mockRequireAdminApi.mockReset();
    mockCount.mockReset();
    mockFindMany.mockReset();
  });

  it("returns 401 when caller is not an authenticated admin (AC-5)", async () => {
    mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());
    const req = new NextRequest("http://localhost/api/admin/media");
    const res = await GET(req);
    expect(res.status).toBe(401);
  });

  it("returns 422 on invalid query parameters (AC-3)", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    const req = new NextRequest(
      "http://localhost/api/admin/media?pageSize=999"
    );
    const res = await GET(req);
    expect(res.status).toBe(422);
  });

  it("returns totalPages: 0 when total is 0 and empty items when page > totalPages (AC-3, AC-7)", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
    mockCount.mockResolvedValueOnce(0);
    mockFindMany.mockResolvedValueOnce([]);

    const emptyRes = await GET(new NextRequest("http://localhost/api/admin/media"));
    const emptyJson = await emptyRes.json();

    expect(emptyRes.status).toBe(200);
    expect(emptyJson).toEqual({
      items: [],
      total: 0,
      page: 1,
      pageSize: 24,
      totalPages: 0,
    });

    mockCount.mockResolvedValueOnce(5);
    mockFindMany.mockResolvedValueOnce([]);

    const overflowRes = await GET(
      new NextRequest("http://localhost/api/admin/media?page=5&folder=blog&q=hero")
    );
    const overflowJson = await overflowRes.json();

    expect(overflowRes.status).toBe(200);
    expect(overflowJson.items).toEqual([]);
    expect(overflowJson.totalPages).toBe(1);
    expect(mockFindMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: {
          AND: [
            {
              OR: [
                { folder: "blog" },
                { folder: { startsWith: "blog/" } },
              ],
            },
            {
              OR: [
                { filename: { contains: "hero", mode: "insensitive" } },
                { altText: { contains: "hero", mode: "insensitive" } },
              ],
            },
          ],
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      })
    );
  });

  it("rolls up seed-assets/* under folder=seed and returns merged folders when includeFolders=1 (AC-3)", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockCount.mockResolvedValueOnce(2);
    mockFindMany
      .mockResolvedValueOnce([{ id: "seed-1", folder: "seed-assets/about-us" }])
      .mockResolvedValueOnce([
        { folder: "seed-assets/about-us" },
        { folder: "hero-banners" },
      ]);

    const res = await GET(
      new NextRequest(
        "http://localhost/api/admin/media?folder=seed&includeFolders=1"
      )
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.folders).toContain("seed");
    expect(json.folders).toContain("hero-banners");
    expect(json.folders).not.toContain("seed-assets/about-us");
    expect(mockFindMany).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        where: {
          AND: [
            {
              OR: [
                { folder: "seed" },
                { folder: { startsWith: "seed-assets/" } },
              ],
            },
          ],
        },
      })
    );
  });
});
