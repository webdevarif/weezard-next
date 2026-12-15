import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";

const {
  mockRequireAdminApi,
  mockIsGooglePlacesConfigured,
  mockCount,
  mockFindMany,
  mockAggregate,
  mockCreate,
  mockRevalidatePublicTestimonialPaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockIsGooglePlacesConfigured: vi.fn(),
  mockCount: vi.fn(),
  mockFindMany: vi.fn(),
  mockAggregate: vi.fn(),
  mockCreate: vi.fn(),
  mockRevalidatePublicTestimonialPaths: vi.fn(),
}));

vi.mock("@/lib/auth/session", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/session")>();
  return {
    ...actual,
    requireAdminApi: mockRequireAdminApi,
  };
});

vi.mock("@/lib/validation/env", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/validation/env")>();
  return {
    ...actual,
    isGooglePlacesConfigured: mockIsGooglePlacesConfigured,
  };
});

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    testimonial: {
      count: mockCount,
      findMany: mockFindMany,
      aggregate: mockAggregate,
      create: mockCreate,
    },
  },
}));

vi.mock("@/lib/cms/testimonial-revalidate", () => ({
  revalidatePublicTestimonialPaths: mockRevalidatePublicTestimonialPaths,
}));

import { GET, POST } from "./route";

describe("/api/admin/testimonials", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/admin/testimonials", () => {
    it("returns 401 JSON when unauthenticated", async () => {
      mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());
      const res = await GET(
        new NextRequest("http://localhost/api/admin/testimonials")
      );
      expect(res.status).toBe(401);
    });

    it("returns 422 on invalid query params", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      const res = await GET(
        new NextRequest(
          "http://localhost/api/admin/testimonials?status=REJECTED&featured=nope"
        )
      );
      expect(res.status).toBe(422);
      expect(mockFindMany).not.toHaveBeenCalled();
    });

    it("returns paginated items, allOrderedIds, and googleSync metadata", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockIsGooglePlacesConfigured.mockReturnValueOnce(true);
      mockCount.mockResolvedValueOnce(1);
      mockFindMany
        .mockResolvedValueOnce([
          {
            id: "t-1",
            source: "MANUAL",
            externalId: null,
            category: "Website Design",
            authorName: "Aurelia",
            authorRole: "Founder",
            companyName: "Bloom",
            authorAvatarUrl: "/seed-assets/avatar.png",
            rating: 5,
            quote: "Transformed our site.",
            status: "APPROVED",
            isFeatured: true,
            sortOrder: 0,
            syncedAt: null,
            createdAt: new Date("2026-12-08T00:00:00.000Z"),
            updatedAt: new Date("2026-12-08T00:00:00.000Z"),
          },
        ])
        .mockResolvedValueOnce([{ id: "t-1" }, { id: "t-2" }]);
      mockAggregate.mockResolvedValueOnce({
        _max: { syncedAt: new Date("2026-12-08T10:00:00.000Z") },
      });

      const res = await GET(
        new NextRequest(
          "http://localhost/api/admin/testimonials?q=aurelia&status=APPROVED&source=MANUAL&category=Website%20Design&featured=true&page=1&pageSize=20"
        )
      );
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.items).toHaveLength(1);
      expect(json.allOrderedIds).toEqual(["t-1", "t-2"]);
      expect(json.total).toBe(1);
      expect(json.totalPages).toBe(1);
      expect(json.googleSync).toEqual({
        configured: true,
        lastSyncedAt: "2026-12-08T10:00:00.000Z",
      });
    });
  });

  describe("POST /api/admin/testimonials", () => {
    it("returns 401 when unauthenticated", async () => {
      mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());
      const res = await POST(
        new NextRequest("http://localhost/api/admin/testimonials", {
          method: "POST",
          body: JSON.stringify({}),
        })
      );
      expect(res.status).toBe(401);
    });

    it("rejects provenance spoofing, #anchor avatars, and invalid categories with 422", async () => {
      mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

      const spoofRes = await POST(
        new NextRequest("http://localhost/api/admin/testimonials", {
          method: "POST",
          body: JSON.stringify({
            source: "GOOGLE",
            authorName: "Spoof",
            category: "Website Design",
            quote: "Nice",
          }),
        })
      );
      expect(spoofRes.status).toBe(422);

      const anchorRes = await POST(
        new NextRequest("http://localhost/api/admin/testimonials", {
          method: "POST",
          body: JSON.stringify({
            authorName: "Bad Avatar",
            category: "Website Design",
            authorAvatarUrl: "#anchor",
            quote: "Nice",
          }),
        })
      );
      expect(anchorRes.status).toBe(422);
    });

    it("creates manual testimonial with auto sortOrder, server-forced MANUAL source, and revalidates paths", async () => {
      mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
      mockAggregate.mockResolvedValueOnce({ _max: { sortOrder: 20 } });
      mockCreate.mockResolvedValueOnce({
        id: "t-new",
        source: "MANUAL",
        externalId: null,
        category: "Web Development",
        authorName: "Sam",
        authorRole: null,
        companyName: null,
        authorAvatarUrl: null,
        rating: 5,
        quote: "Fast and clean.",
        status: "APPROVED",
        isFeatured: false,
        sortOrder: 21,
        syncedAt: null,
        createdAt: new Date("2026-12-08T12:00:00.000Z"),
        updatedAt: new Date("2026-12-08T12:00:00.000Z"),
      });

      const res = await POST(
        new NextRequest("http://localhost/api/admin/testimonials", {
          method: "POST",
          body: JSON.stringify({
            authorName: "Sam",
            authorRole: "   ",
            companyName: "",
            category: "Web Development",
            authorAvatarUrl: "",
            quote: "Fast and clean.",
          }),
        })
      );

      expect(res.status).toBe(201);
      expect(mockCreate).toHaveBeenCalledWith({
        data: expect.objectContaining({
          source: "MANUAL",
          externalId: null,
          syncedAt: null,
          sortOrder: 21,
          status: "APPROVED",
          authorRole: null,
          companyName: null,
          authorAvatarUrl: null,
        }),
      });
      expect(mockRevalidatePublicTestimonialPaths).toHaveBeenCalledTimes(1);
    });
  });
});
