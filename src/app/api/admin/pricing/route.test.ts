import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const {
  mockRequireAdminApi,
  mockPricingFindMany,
  mockPricingFindUnique,
  mockPricingAggregate,
  mockPricingCreate,
  mockRevalidatePublicPricingPaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockPricingFindMany: vi.fn(),
  mockPricingFindUnique: vi.fn(),
  mockPricingAggregate: vi.fn(),
  mockPricingCreate: vi.fn(),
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
      findUnique: mockPricingFindUnique,
      aggregate: mockPricingAggregate,
      create: mockPricingCreate,
    },
  },
}));

vi.mock("@/lib/cms/pricing-revalidate", () => ({
  revalidatePublicPricingPaths: mockRevalidatePublicPricingPaths,
}));

import { GET, POST } from "./route";

const VALID_PLAN_BODY = {
  name: "Growth",
  slug: "growth",
  description: "Ideal for scaling businesses.",
  monthlyCents: 19900,
  yearlyCents: 199000,
  isStartingPrice: true,
  currency: "usd",
  billingLabel: "/month",
  features: ["Custom Website", "Advanced SEO"],
  ctaLabel: "Get Growth",
  ctaHref: "/contact-us",
  isHighlighted: true,
  status: "PUBLISHED",
};

describe("/api/admin/pricing (Spec 0008 AC-1, AC-3, AC-5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/admin/pricing", () => {
    it("returns 401 JSON when unauthenticated", async () => {
      mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());

      const res = await GET(
        new NextRequest("http://localhost/api/admin/pricing")
      );
      expect(res.status).toBe(401);
      await expect(res.json()).resolves.toMatchObject({
        error: expect.any(String),
      });
    });

    it("returns 422 on invalid query params", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });

      const res = await GET(
        new NextRequest(
          "http://localhost/api/admin/pricing?status=INVALID&highlighted=maybe"
        )
      );
      expect(res.status).toBe(422);
      expect(mockPricingFindMany).not.toHaveBeenCalled();
    });

    it("filters by q, status, and highlighted, orders by sortOrder asc then createdAt asc, and returns { items, total }", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockPricingFindMany.mockResolvedValueOnce([
        {
          id: "plan-1",
          slug: "growth",
          name: "Growth",
          badge: "Most Popular",
          description: "Ideal for scaling businesses.",
          monthlyCents: 19900,
          yearlyCents: 199000,
          isStartingPrice: true,
          priceDisplay: null,
          currency: "USD",
          billingLabel: "/month",
          features: ["Custom Website", "Advanced SEO"],
          ctaLabel: "Get Growth",
          ctaHref: "/contact-us",
          isHighlighted: true,
          sortOrder: 1,
          status: "PUBLISHED",
          createdAt: new Date("2026-12-08T00:00:00.000Z"),
          updatedAt: new Date("2026-12-08T00:00:00.000Z"),
        },
      ]);

      const res = await GET(
        new NextRequest(
          "http://localhost/api/admin/pricing?q=growth&status=PUBLISHED&highlighted=true"
        )
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.total).toBe(1);
      expect(json.items).toHaveLength(1);
      expect(json.items[0]).toMatchObject({
        id: "plan-1",
        slug: "growth",
        badge: "Most Popular",
        isHighlighted: true,
      });

      expect(mockPricingFindMany).toHaveBeenCalledWith({
        where: {
          status: "PUBLISHED",
          isHighlighted: true,
          OR: [
            { name: { contains: "growth", mode: "insensitive" } },
            { slug: { contains: "growth", mode: "insensitive" } },
            { description: { contains: "growth", mode: "insensitive" } },
            { badge: { contains: "growth", mode: "insensitive" } },
          ],
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });
    });
  });

  describe("POST /api/admin/pricing", () => {
    it("returns 401 JSON when unauthenticated", async () => {
      mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());

      const res = await POST(
        new NextRequest("http://localhost/api/admin/pricing", {
          method: "POST",
          body: JSON.stringify(VALID_PLAN_BODY),
        })
      );
      expect(res.status).toBe(401);
    });

    it("returns 422 on invalid JSON body, Zod validation errors, and reserved slugs", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      const badJsonRes = await POST(
        new NextRequest("http://localhost/api/admin/pricing", {
          method: "POST",
          body: "{bad-json",
        })
      );
      expect(badJsonRes.status).toBe(422);

      const zodRes = await POST(
        new NextRequest("http://localhost/api/admin/pricing", {
          method: "POST",
          body: JSON.stringify({
            ...VALID_PLAN_BODY,
            ctaHref: "javascript:alert(1)",
            features: [],
          }),
        })
      );
      expect(zodRes.status).toBe(422);

      for (const reserved of ["new", "edit", "admin", "api", " NEW "]) {
        const reservedRes = await POST(
          new NextRequest("http://localhost/api/admin/pricing", {
            method: "POST",
            body: JSON.stringify({
              ...VALID_PLAN_BODY,
              slug: reserved,
            }),
          })
        );
        expect(reservedRes.status).toBe(422);
      }

      expect(mockPricingCreate).not.toHaveBeenCalled();
    });

    it("returns 409 on duplicate slug lookup or Prisma P2002 race condition", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      mockPricingFindUnique.mockResolvedValueOnce({ id: "existing-plan" });
      const duplicateRes = await POST(
        new NextRequest("http://localhost/api/admin/pricing", {
          method: "POST",
          body: JSON.stringify(VALID_PLAN_BODY),
        })
      );
      expect(duplicateRes.status).toBe(409);

      mockPricingFindUnique.mockResolvedValueOnce(null);
      mockPricingAggregate.mockResolvedValueOnce({ _max: { sortOrder: 1 } });
      mockPricingCreate.mockRejectedValueOnce({ code: "P2002" });

      const p2002Res = await POST(
        new NextRequest("http://localhost/api/admin/pricing", {
          method: "POST",
          body: JSON.stringify(VALID_PLAN_BODY),
        })
      );
      expect(p2002Res.status).toBe(409);
      expect(mockRevalidatePublicPricingPaths).not.toHaveBeenCalled();
    });

    it("auto-assigns sortOrder = (_max.sortOrder ?? -1) + 1 when omitted, revalidates, and returns 201", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      // Empty table (_max.sortOrder: null -> 0)
      mockPricingFindUnique.mockResolvedValueOnce(null);
      mockPricingAggregate.mockResolvedValueOnce({ _max: { sortOrder: null } });
      mockPricingCreate.mockResolvedValueOnce({
        id: "plan-1",
        ...VALID_PLAN_BODY,
        slug: "growth",
        currency: "USD",
        badge: null,
        priceDisplay: null,
        sortOrder: 0,
        createdAt: new Date("2026-12-08T00:00:00.000Z"),
        updatedAt: new Date("2026-12-08T00:00:00.000Z"),
      });

      const firstRes = await POST(
        new NextRequest("http://localhost/api/admin/pricing", {
          method: "POST",
          body: JSON.stringify({
            ...VALID_PLAN_BODY,
            slug: "  GROWTH  ",
            badge: "  ",
            priceDisplay: "",
          }),
        })
      );

      expect(firstRes.status).toBe(201);
      expect(mockPricingCreate).toHaveBeenCalledWith({
        data: expect.objectContaining({
          slug: "growth",
          currency: "USD",
          badge: null,
          priceDisplay: null,
          sortOrder: 0,
        }),
      });
      expect(mockRevalidatePublicPricingPaths).toHaveBeenCalledTimes(1);

      // Existing plans (_max.sortOrder: 2 -> 3)
      vi.clearAllMocks();
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
      mockPricingFindUnique.mockResolvedValueOnce(null);
      mockPricingAggregate.mockResolvedValueOnce({ _max: { sortOrder: 2 } });
      mockPricingCreate.mockResolvedValueOnce({
        id: "plan-4",
        ...VALID_PLAN_BODY,
        slug: "enterprise",
        currency: "USD",
        badge: null,
        priceDisplay: null,
        sortOrder: 3,
        createdAt: new Date("2026-12-08T00:00:00.000Z"),
        updatedAt: new Date("2026-12-08T00:00:00.000Z"),
      });

      const nextRes = await POST(
        new NextRequest("http://localhost/api/admin/pricing", {
          method: "POST",
          body: JSON.stringify({
            ...VALID_PLAN_BODY,
            slug: "enterprise",
          }),
        })
      );
      expect(nextRes.status).toBe(201);
      expect(mockPricingCreate).toHaveBeenCalledWith({
        data: expect.objectContaining({
          slug: "enterprise",
          sortOrder: 3,
        }),
      });
      expect(mockRevalidatePublicPricingPaths).toHaveBeenCalledTimes(1);
    });

    it("honors explicit sortOrder without calling aggregate and returns 201", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockPricingFindUnique.mockResolvedValueOnce(null);
      mockPricingCreate.mockResolvedValueOnce({
        id: "plan-explicit",
        ...VALID_PLAN_BODY,
        currency: "USD",
        badge: "New",
        priceDisplay: null,
        sortOrder: 5,
        createdAt: new Date("2026-12-08T00:00:00.000Z"),
        updatedAt: new Date("2026-12-08T00:00:00.000Z"),
      });

      const res = await POST(
        new NextRequest("http://localhost/api/admin/pricing", {
          method: "POST",
          body: JSON.stringify({
            ...VALID_PLAN_BODY,
            badge: "  New  ",
            sortOrder: 5,
          }),
        })
      );

      expect(res.status).toBe(201);
      expect(mockPricingAggregate).not.toHaveBeenCalled();
      expect(mockPricingCreate).toHaveBeenCalledWith({
        data: expect.objectContaining({
          badge: "New",
          sortOrder: 5,
        }),
      });
      expect(mockRevalidatePublicPricingPaths).toHaveBeenCalledTimes(1);
    });
  });
});
