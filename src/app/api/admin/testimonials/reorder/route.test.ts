import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const {
  mockRequireAdminApi,
  mockFindMany,
  mockUpdate,
  mockTransaction,
  mockRevalidatePublicTestimonialPaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockFindMany: vi.fn(),
  mockUpdate: vi.fn(),
  mockTransaction: vi.fn(),
  mockRevalidatePublicTestimonialPaths: vi.fn(),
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
    testimonial: {
      findMany: mockFindMany,
      update: mockUpdate,
    },
    $transaction: mockTransaction,
  },
}));

vi.mock("@/lib/cms/testimonial-revalidate", () => ({
  revalidatePublicTestimonialPaths: mockRevalidatePublicTestimonialPaths,
}));

import { PATCH } from "./route";

describe("PATCH /api/admin/testimonials/reorder", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());
    const res = await PATCH(
      new NextRequest("http://localhost/api/admin/testimonials/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["t-1"] }),
      })
    );
    expect(res.status).toBe(401);
  });

  it("returns 422 on duplicate or incomplete IDs and 404 on unknown IDs", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

    const dupRes = await PATCH(
      new NextRequest("http://localhost/api/admin/testimonials/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["t-1", "t-1"] }),
      })
    );
    expect(dupRes.status).toBe(422);

    mockFindMany.mockResolvedValueOnce([{ id: "t-1" }, { id: "t-2" }]);
    const unknownRes = await PATCH(
      new NextRequest("http://localhost/api/admin/testimonials/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["t-1", "t-999"] }),
      })
    );
    expect(unknownRes.status).toBe(404);

    mockFindMany.mockResolvedValueOnce([{ id: "t-1" }, { id: "t-2" }]);
    const incompleteRes = await PATCH(
      new NextRequest("http://localhost/api/admin/testimonials/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["t-1"] }),
      })
    );
    expect(incompleteRes.status).toBe(422);
  });

  it("reorders atomically inside prisma.$transaction and revalidates paths", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockFindMany
      .mockResolvedValueOnce([{ id: "t-1" }, { id: "t-2" }])
      .mockResolvedValueOnce([
        {
          id: "t-2",
          source: "MANUAL",
          externalId: null,
          category: "Website Design",
          authorName: "Second",
          authorRole: null,
          companyName: null,
          authorAvatarUrl: null,
          rating: 5,
          quote: "Q2",
          status: "APPROVED",
          isFeatured: false,
          sortOrder: 0,
          syncedAt: null,
          createdAt: new Date("2026-12-08T00:00:00.000Z"),
          updatedAt: new Date("2026-12-08T00:00:00.000Z"),
        },
        {
          id: "t-1",
          source: "MANUAL",
          externalId: null,
          category: "Website Design",
          authorName: "First",
          authorRole: null,
          companyName: null,
          authorAvatarUrl: null,
          rating: 5,
          quote: "Q1",
          status: "APPROVED",
          isFeatured: false,
          sortOrder: 1,
          syncedAt: null,
          createdAt: new Date("2026-12-08T00:00:00.000Z"),
          updatedAt: new Date("2026-12-08T00:00:00.000Z"),
        },
      ]);
    mockTransaction.mockResolvedValueOnce([]);

    const res = await PATCH(
      new NextRequest("http://localhost/api/admin/testimonials/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["t-2", "t-1"] }),
      })
    );

    expect(res.status).toBe(200);
    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(mockUpdate).toHaveBeenNthCalledWith(1, {
      where: { id: "t-2" },
      data: { sortOrder: 0 },
    });
    expect(mockUpdate).toHaveBeenNthCalledWith(2, {
      where: { id: "t-1" },
      data: { sortOrder: 1 },
    });
    expect(mockRevalidatePublicTestimonialPaths).toHaveBeenCalledTimes(1);

    const json = await res.json();
    expect(json.orderedIds).toEqual(["t-2", "t-1"]);
  });
});
