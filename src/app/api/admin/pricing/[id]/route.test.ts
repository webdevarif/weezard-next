import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const {
  mockRequireAdminApi,
  mockPricingFindUnique,
  mockPricingUpdate,
  mockPricingDelete,
  mockRevalidatePublicPricingPaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockPricingFindUnique: vi.fn(),
  mockPricingUpdate: vi.fn(),
  mockPricingDelete: vi.fn(),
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
      findUnique: mockPricingFindUnique,
      update: mockPricingUpdate,
      delete: mockPricingDelete,
    },
  },
}));

vi.mock("@/lib/cms/pricing-revalidate", () => ({
  revalidatePublicPricingPaths: mockRevalidatePublicPricingPaths,
}));

import { DELETE, GET, PATCH } from "./route";

function contextFor(id: string) {
  return { params: Promise.resolve({ id }) };
}

describe("/api/admin/pricing/[id] (Spec 0008 AC-3, AC-4, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 JSON on GET, PATCH, and DELETE when unauthenticated", async () => {
    mockRequireAdminApi.mockRejectedValue(new AdminUnauthorizedError());

    const getRes = await GET(
      new NextRequest("http://localhost/api/admin/pricing/plan-1"),
      contextFor("plan-1")
    );
    const patchRes = await PATCH(
      new NextRequest("http://localhost/api/admin/pricing/plan-1", {
        method: "PATCH",
        body: JSON.stringify({ name: "Updated" }),
      }),
      contextFor("plan-1")
    );
    const deleteRes = await DELETE(
      new NextRequest("http://localhost/api/admin/pricing/plan-1", {
        method: "DELETE",
      }),
      contextFor("plan-1")
    );

    expect(getRes.status).toBe(401);
    expect(patchRes.status).toBe(401);
    expect(deleteRes.status).toBe(401);
  });

  describe("GET /api/admin/pricing/[id]", () => {
    it("returns 404 when plan is missing and 200 with { item } when found", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPricingFindUnique.mockResolvedValueOnce(null);
      const missingRes = await GET(
        new NextRequest("http://localhost/api/admin/pricing/missing"),
        contextFor("missing")
      );
      expect(missingRes.status).toBe(404);

      mockPricingFindUnique.mockResolvedValueOnce({
        id: "plan-1",
        slug: "starter",
        name: "Starter",
        badge: null,
        description: "Starter desc",
        monthlyCents: 9900,
        yearlyCents: null,
        isStartingPrice: false,
        priceDisplay: null,
        currency: "USD",
        billingLabel: "/month",
        features: ["Feature 1"],
        ctaLabel: "Talk to us",
        ctaHref: "/contact-us",
        isHighlighted: false,
        sortOrder: 0,
        status: "PUBLISHED",
        createdAt: new Date("2026-12-08T00:00:00.000Z"),
        updatedAt: new Date("2026-12-08T00:00:00.000Z"),
      });

      const okRes = await GET(
        new NextRequest("http://localhost/api/admin/pricing/plan-1"),
        contextFor("plan-1")
      );
      expect(okRes.status).toBe(200);
      await expect(okRes.json()).resolves.toMatchObject({
        item: { id: "plan-1", slug: "starter", name: "Starter" },
      });
    });
  });

  describe("PATCH /api/admin/pricing/[id]", () => {
    it("returns 422 on invalid JSON, .strict() extra keys, invalid currency, or unsafe ctaHref before querying DB", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      const badJsonRes = await PATCH(
        new NextRequest("http://localhost/api/admin/pricing/plan-1", {
          method: "PATCH",
          body: "{invalid",
        }),
        contextFor("plan-1")
      );
      expect(badJsonRes.status).toBe(422);

      const extraKeyRes = await PATCH(
        new NextRequest("http://localhost/api/admin/pricing/plan-1", {
          method: "PATCH",
          body: JSON.stringify({ unknownKey: "value" }),
        }),
        contextFor("plan-1")
      );
      expect(extraKeyRes.status).toBe(422);

      const badCurrencyRes = await PATCH(
        new NextRequest("http://localhost/api/admin/pricing/plan-1", {
          method: "PATCH",
          body: JSON.stringify({ currency: "US" }),
        }),
        contextFor("plan-1")
      );
      expect(badCurrencyRes.status).toBe(422);

      const unsafeHrefRes = await PATCH(
        new NextRequest("http://localhost/api/admin/pricing/plan-1", {
          method: "PATCH",
          body: JSON.stringify({ ctaHref: "//evil.com" }),
        }),
        contextFor("plan-1")
      );
      expect(unsafeHrefRes.status).toBe(422);

      expect(mockPricingFindUnique).not.toHaveBeenCalled();
    });

    it("returns 422 on reserved slug and 409 on duplicate slug or P2002", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPricingFindUnique.mockResolvedValueOnce({
        id: "plan-1",
        slug: "starter",
      });
      const reservedRes = await PATCH(
        new NextRequest("http://localhost/api/admin/pricing/plan-1", {
          method: "PATCH",
          body: JSON.stringify({ slug: "edit" }),
        }),
        contextFor("plan-1")
      );
      expect(reservedRes.status).toBe(422);

      mockPricingFindUnique
        .mockResolvedValueOnce({ id: "plan-1", slug: "starter" })
        .mockResolvedValueOnce({ id: "plan-2" });
      const duplicateRes = await PATCH(
        new NextRequest("http://localhost/api/admin/pricing/plan-1", {
          method: "PATCH",
          body: JSON.stringify({ slug: "growth" }),
        }),
        contextFor("plan-1")
      );
      expect(duplicateRes.status).toBe(409);

      mockPricingFindUnique
        .mockResolvedValueOnce({ id: "plan-1", slug: "starter" })
        .mockResolvedValueOnce(null);
      mockPricingUpdate.mockRejectedValueOnce({ code: "P2002" });
      const p2002Res = await PATCH(
        new NextRequest("http://localhost/api/admin/pricing/plan-1", {
          method: "PATCH",
          body: JSON.stringify({ slug: "race-slug" }),
        }),
        contextFor("plan-1")
      );
      expect(p2002Res.status).toBe(409);
      expect(mockRevalidatePublicPricingPaths).not.toHaveBeenCalled();
    });

    it("returns 404 when plan is missing or Prisma throws P2025", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPricingFindUnique.mockResolvedValueOnce(null);
      const missingRes = await PATCH(
        new NextRequest("http://localhost/api/admin/pricing/missing", {
          method: "PATCH",
          body: JSON.stringify({ name: "Updated" }),
        }),
        contextFor("missing")
      );
      expect(missingRes.status).toBe(404);

      mockPricingFindUnique.mockResolvedValueOnce({
        id: "plan-1",
        slug: "starter",
      });
      mockPricingUpdate.mockRejectedValueOnce({ code: "P2025" });
      const p2025Res = await PATCH(
        new NextRequest("http://localhost/api/admin/pricing/plan-1", {
          method: "PATCH",
          body: JSON.stringify({ name: "Updated" }),
        }),
        contextFor("plan-1")
      );
      expect(p2025Res.status).toBe(404);
    });

    it("performs partial update without clobbering omitted fields, normalizes '' -> null, and revalidates public pricing paths", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPricingFindUnique.mockResolvedValueOnce({
        id: "plan-1",
        slug: "starter",
      });
      mockPricingUpdate.mockResolvedValueOnce({
        id: "plan-1",
        slug: "starter",
        name: "Starter Plus",
        badge: null,
        description: "Starter desc",
        monthlyCents: 9900,
        yearlyCents: null,
        isStartingPrice: false,
        priceDisplay: null,
        currency: "USD",
        billingLabel: "/month",
        features: ["Feature 1"],
        ctaLabel: "Talk to us",
        ctaHref: "/contact-us",
        isHighlighted: true,
        sortOrder: 0,
        status: "PUBLISHED",
        createdAt: new Date("2026-12-08T00:00:00.000Z"),
        updatedAt: new Date("2026-12-08T01:00:00.000Z"),
      });

      const res = await PATCH(
        new NextRequest("http://localhost/api/admin/pricing/plan-1", {
          method: "PATCH",
          body: JSON.stringify({
            name: "  Starter Plus  ",
            slug: "starter",
            badge: "",
            priceDisplay: "   ",
            isHighlighted: true,
          }),
        }),
        contextFor("plan-1")
      );

      expect(res.status).toBe(200);
      // Same slug should not perform a duplicate-slug lookup
      expect(mockPricingFindUnique).toHaveBeenCalledTimes(1);

      const updateCall = mockPricingUpdate.mock.calls[0][0];
      expect(updateCall.where).toEqual({ id: "plan-1" });
      expect(updateCall.data).toEqual({
        name: "Starter Plus",
        slug: "starter",
        badge: null,
        priceDisplay: null,
        isHighlighted: true,
      });
      expect(updateCall.data).not.toHaveProperty("status");
      expect(updateCall.data).not.toHaveProperty("monthlyCents");
      expect(updateCall.data).not.toHaveProperty("currency");
      expect(mockRevalidatePublicPricingPaths).toHaveBeenCalledTimes(1);
    });
  });

  describe("DELETE /api/admin/pricing/[id]", () => {
    it("returns 404 when plan is missing or Prisma throws P2025", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPricingFindUnique.mockResolvedValueOnce(null);
      const missingRes = await DELETE(
        new NextRequest("http://localhost/api/admin/pricing/missing", {
          method: "DELETE",
        }),
        contextFor("missing")
      );
      expect(missingRes.status).toBe(404);
      expect(mockPricingDelete).not.toHaveBeenCalled();

      mockPricingFindUnique.mockResolvedValueOnce({ id: "plan-1" });
      mockPricingDelete.mockRejectedValueOnce({ code: "P2025" });
      const p2025Res = await DELETE(
        new NextRequest("http://localhost/api/admin/pricing/plan-1", {
          method: "DELETE",
        }),
        contextFor("plan-1")
      );
      expect(p2025Res.status).toBe(404);
      expect(mockRevalidatePublicPricingPaths).not.toHaveBeenCalled();
    });

    it("deletes plan (200 { deleted: true, id }) and revalidates public pricing paths", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
      mockPricingFindUnique.mockResolvedValueOnce({ id: "plan-1" });
      mockPricingDelete.mockResolvedValueOnce({ id: "plan-1" });

      const res = await DELETE(
        new NextRequest("http://localhost/api/admin/pricing/plan-1", {
          method: "DELETE",
        }),
        contextFor("plan-1")
      );

      expect(res.status).toBe(200);
      await expect(res.json()).resolves.toEqual({ deleted: true, id: "plan-1" });
      expect(mockPricingDelete).toHaveBeenCalledWith({
        where: { id: "plan-1" },
      });
      expect(mockRevalidatePublicPricingPaths).toHaveBeenCalledTimes(1);
    });
  });
});
