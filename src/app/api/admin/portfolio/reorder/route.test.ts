import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const {
  mockRequireAdminApi,
  mockPortfolioFindMany,
  mockPortfolioUpdate,
  mockTransaction,
  mockRevalidatePublicPortfolioPaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockPortfolioFindMany: vi.fn(),
  mockPortfolioUpdate: vi.fn(),
  mockTransaction: vi.fn(),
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
      findMany: mockPortfolioFindMany,
      update: mockPortfolioUpdate,
    },
    $transaction: mockTransaction,
  },
}));

vi.mock("@/lib/cms/portfolio-revalidate", () => ({
  revalidatePublicPortfolioPaths: mockRevalidatePublicPortfolioPaths,
}));

import { PATCH } from "./route";

describe("PATCH /api/admin/portfolio/reorder (Spec 0009 AC-4, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTransaction.mockImplementation(async (ops: Promise<unknown>[]) =>
      Promise.all(ops)
    );
  });

  it("returns 401 JSON when unauthenticated", async () => {
    mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());

    const res = await PATCH(
      new NextRequest("http://localhost/api/admin/portfolio/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["item-1"] }),
      })
    );
    expect(res.status).toBe(401);
  });

  it("returns 422 on invalid JSON, empty/duplicate orderedIds, or incomplete/mismatched ID set", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

    const badJsonRes = await PATCH(
      new NextRequest("http://localhost/api/admin/portfolio/reorder", {
        method: "PATCH",
        body: "{bad",
      })
    );
    expect(badJsonRes.status).toBe(422);

    const emptyRes = await PATCH(
      new NextRequest("http://localhost/api/admin/portfolio/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: [] }),
      })
    );
    expect(emptyRes.status).toBe(422);

    const duplicateRes = await PATCH(
      new NextRequest("http://localhost/api/admin/portfolio/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["item-1", "item-1"] }),
      })
    );
    expect(duplicateRes.status).toBe(422);

    // Incomplete set compared to DB
    mockPortfolioFindMany.mockResolvedValueOnce([
      { id: "item-1" },
      { id: "item-2" },
      { id: "item-3" },
    ]);
    const incompleteRes = await PATCH(
      new NextRequest("http://localhost/api/admin/portfolio/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["item-2", "item-1"] }),
      })
    );
    expect(incompleteRes.status).toBe(422);
    expect(mockTransaction).not.toHaveBeenCalled();
  });

  it("returns 404 when any orderedId does not exist in DB or transaction throws P2025", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

    mockPortfolioFindMany.mockResolvedValueOnce([
      { id: "item-1" },
      { id: "item-2" },
    ]);
    const unknownRes = await PATCH(
      new NextRequest("http://localhost/api/admin/portfolio/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["item-1", "item-missing"] }),
      })
    );
    expect(unknownRes.status).toBe(404);
    expect(mockTransaction).not.toHaveBeenCalled();

    // Concurrent delete race inside $transaction -> P2025
    mockPortfolioFindMany.mockResolvedValueOnce([
      { id: "item-1" },
      { id: "item-2" },
    ]);
    mockPortfolioUpdate.mockResolvedValue(undefined);
    mockTransaction.mockRejectedValueOnce({ code: "P2025" });

    const p2025Res = await PATCH(
      new NextRequest("http://localhost/api/admin/portfolio/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["item-2", "item-1"] }),
      })
    );
    expect(p2025Res.status).toBe(404);
    expect(mockRevalidatePublicPortfolioPaths).not.toHaveBeenCalled();
  });

  it("updates sortOrder atomically via prisma.$transaction, calls revalidatePublicPortfolioPaths(), and returns { items, orderedIds }", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });

    const reorderedRows = [
      {
        id: "item-2",
        slug: "project-two",
        title: "Project Two",
        clientName: "Client Two",
        category: "Web Development",
        summary: "Summary two",
        challenge: "Challenge two",
        solution: "Solution two",
        projectUrl: null,
        tags: ["Next.js"],
        isFeatured: true,
        sortOrder: 0,
        status: "PUBLISHED",
        thumbnailId: null,
        thumbnail: null,
        _count: { gallery: 2 },
        createdAt: new Date("2026-12-08T00:00:00.000Z"),
        updatedAt: new Date("2026-12-08T01:00:00.000Z"),
      },
      {
        id: "item-1",
        slug: "project-one",
        title: "Project One",
        clientName: "Client One",
        category: "UI/UX Design",
        summary: "Summary one",
        challenge: "Challenge one",
        solution: "Solution one",
        projectUrl: "https://example.com",
        tags: ["Fintech"],
        isFeatured: false,
        sortOrder: 1,
        status: "PUBLISHED",
        thumbnailId: null,
        thumbnail: null,
        _count: { gallery: 0 },
        createdAt: new Date("2026-12-08T00:00:00.000Z"),
        updatedAt: new Date("2026-12-08T01:00:00.000Z"),
      },
    ];

    mockPortfolioFindMany
      .mockResolvedValueOnce([{ id: "item-1" }, { id: "item-2" }])
      .mockResolvedValueOnce(reorderedRows);
    mockPortfolioUpdate.mockResolvedValue({});

    const res = await PATCH(
      new NextRequest("http://localhost/api/admin/portfolio/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["item-2", "item-1"] }),
      })
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(mockPortfolioUpdate).toHaveBeenNthCalledWith(1, {
      where: { id: "item-2" },
      data: { sortOrder: 0 },
    });
    expect(mockPortfolioUpdate).toHaveBeenNthCalledWith(2, {
      where: { id: "item-1" },
      data: { sortOrder: 1 },
    });
    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(mockRevalidatePublicPortfolioPaths).toHaveBeenCalledTimes(1);
    expect(mockRevalidatePublicPortfolioPaths).toHaveBeenCalledWith();
    expect(mockPortfolioFindMany).toHaveBeenLastCalledWith({
      select: expect.objectContaining({
        id: true,
        slug: true,
        thumbnail: expect.any(Object),
        _count: { select: { gallery: true } },
      }),
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    expect(json.orderedIds).toEqual(["item-2", "item-1"]);
    expect(json.items.map((item: { id: string }) => item.id)).toEqual([
      "item-2",
      "item-1",
    ]);
    expect(json.items.map((item: { galleryCount: number }) => item.galleryCount)).toEqual([
      2,
      0,
    ]);
  });
});
