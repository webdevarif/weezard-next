import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const {
  mockRequireAdminApi,
  mockPricingFindMany,
  mockPricingUpdate,
  mockTransaction,
  mockRevalidatePublicPricingPaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockPricingFindMany: vi.fn(),
  mockPricingUpdate: vi.fn(),
  mockTransaction: vi.fn(),
  mockRevalidatePublicPricingPaths: vi.fn(),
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
    pricingPlan: {
      findMany: mockPricingFindMany,
      update: mockPricingUpdate,
    },
    $transaction: mockTransaction,
  },
}));

vi.mock("@/lib/cms/pricing-revalidate", () => ({
  revalidatePublicPricingPaths: mockRevalidatePublicPricingPaths,
}));

import { PATCH } from "./route";

describe("PATCH /api/admin/pricing/reorder (Spec 0008 AC-4, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTransaction.mockImplementation(async (ops: Promise<unknown>[]) =>
      Promise.all(ops)
    );
  });

  it("returns 401 JSON when unauthenticated", async () => {
    mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());

    const res = await PATCH(
      new NextRequest("http://localhost/api/admin/pricing/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["plan-1"] }),
      })
    );
    expect(res.status).toBe(401);
  });

  it("returns 422 on invalid JSON, empty/duplicate orderedIds, or incomplete/mismatched plan ID set", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

    const badJsonRes = await PATCH(
      new NextRequest("http://localhost/api/admin/pricing/reorder", {
        method: "PATCH",
        body: "{bad",
      })
    );
    expect(badJsonRes.status).toBe(422);

    const emptyRes = await PATCH(
      new NextRequest("http://localhost/api/admin/pricing/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: [] }),
      })
    );
    expect(emptyRes.status).toBe(422);

    const duplicateRes = await PATCH(
      new NextRequest("http://localhost/api/admin/pricing/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["plan-1", "plan-1"] }),
      })
    );
    expect(duplicateRes.status).toBe(422);

    // Incomplete set vs existing DB plans
    mockPricingFindMany.mockResolvedValueOnce([
      { id: "plan-1" },
      { id: "plan-2" },
      { id: "plan-3" },
    ]);
    const incompleteRes = await PATCH(
      new NextRequest("http://localhost/api/admin/pricing/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["plan-2", "plan-1"] }),
      })
    );
    expect(incompleteRes.status).toBe(422);
    expect(mockTransaction).not.toHaveBeenCalled();
  });

  it("returns 404 when any orderedId does not exist in DB or transaction throws P2025", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

    mockPricingFindMany.mockResolvedValueOnce([
      { id: "plan-1" },
      { id: "plan-2" },
    ]);
    const unknownRes = await PATCH(
      new NextRequest("http://localhost/api/admin/pricing/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["plan-1", "plan-missing"] }),
      })
    );
    expect(unknownRes.status).toBe(404);
    expect(mockTransaction).not.toHaveBeenCalled();

    // Concurrent delete race inside $transaction -> P2025
    mockPricingFindMany.mockResolvedValueOnce([
      { id: "plan-1" },
      { id: "plan-2" },
    ]);
    mockPricingUpdate.mockResolvedValue(undefined);
    mockTransaction.mockRejectedValueOnce({ code: "P2025" });

    const p2025Res = await PATCH(
      new NextRequest("http://localhost/api/admin/pricing/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["plan-2", "plan-1"] }),
      })
    );
    expect(p2025Res.status).toBe(404);
    expect(mockRevalidatePublicPricingPaths).not.toHaveBeenCalled();
  });

  it("updates sortOrder atomically via prisma.$transaction, revalidates paths, and returns { items } in new order", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });

    const reorderedRows = [
      {
        id: "plan-2",
        slug: "growth",
        name: "Growth",
        badge: "Most Popular",
        description: "Growth desc",
        monthlyCents: 19900,
        yearlyCents: 199000,
        isStartingPrice: false,
        priceDisplay: null,
        currency: "USD",
        billingLabel: "/month",
        features: ["Feature A"],
        ctaLabel: "Get Growth",
        ctaHref: "/contact-us",
        isHighlighted: true,
        sortOrder: 0,
        status: "PUBLISHED",
        createdAt: new Date("2026-12-08T00:00:00.000Z"),
        updatedAt: new Date("2026-12-08T01:00:00.000Z"),
      },
      {
        id: "plan-1",
        slug: "starter",
        name: "Starter",
        badge: null,
        description: "Starter desc",
        monthlyCents: 9900,
        yearlyCents: null,
        isStartingPrice: true,
        priceDisplay: null,
        currency: "USD",
        billingLabel: "/month",
        features: ["Feature B"],
        ctaLabel: "Talk to us",
        ctaHref: "/contact-us",
        isHighlighted: false,
        sortOrder: 1,
        status: "PUBLISHED",
        createdAt: new Date("2026-12-08T00:00:00.000Z"),
        updatedAt: new Date("2026-12-08T01:00:00.000Z"),
      },
    ];

    mockPricingFindMany
      .mockResolvedValueOnce([{ id: "plan-1" }, { id: "plan-2" }])
      .mockResolvedValueOnce(reorderedRows);
    mockPricingUpdate.mockResolvedValue({});

    const res = await PATCH(
      new NextRequest("http://localhost/api/admin/pricing/reorder", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: ["plan-2", "plan-1"] }),
      })
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(mockPricingUpdate).toHaveBeenNthCalledWith(1, {
      where: { id: "plan-2" },
      data: { sortOrder: 0 },
    });
    expect(mockPricingUpdate).toHaveBeenNthCalledWith(2, {
      where: { id: "plan-1" },
      data: { sortOrder: 1 },
    });
    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(mockRevalidatePublicPricingPaths).toHaveBeenCalledTimes(1);
    expect(mockPricingFindMany).toHaveBeenLastCalledWith({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    expect(json.items.map((item: { id: string }) => item.id)).toEqual([
      "plan-2",
      "plan-1",
    ]);
  });
});
