import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";
import {
  GooglePlacesNotConfiguredError,
  GooglePlacesUpstreamError,
  GoogleSyncRateLimitError,
} from "@/lib/cms/google-places";

const {
  mockRequireAdminApi,
  mockIsGooglePlacesConfigured,
  mockEnforceGoogleSyncRateLimit,
  mockSyncGoogleReviews,
  mockRevalidatePublicTestimonialPaths,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockIsGooglePlacesConfigured: vi.fn(),
  mockEnforceGoogleSyncRateLimit: vi.fn(),
  mockSyncGoogleReviews: vi.fn(),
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

vi.mock("@/lib/cms/google-places", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/cms/google-places")>();
  return {
    ...actual,
    enforceGoogleSyncRateLimit: mockEnforceGoogleSyncRateLimit,
    syncGoogleReviews: mockSyncGoogleReviews,
  };
});

vi.mock("@/lib/cms/testimonial-revalidate", () => ({
  revalidatePublicTestimonialPaths: mockRevalidatePublicTestimonialPaths,
}));

import { POST } from "./route";

describe("POST /api/admin/testimonials/sync-google", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    mockRequireAdminApi.mockRejectedValueOnce(new AdminUnauthorizedError());
    const res = await POST(
      new NextRequest("http://localhost/api/admin/testimonials/sync-google", {
        method: "POST",
      })
    );
    expect(res.status).toBe(401);
  });

  it("returns 429 with Retry-After when rate limited", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockEnforceGoogleSyncRateLimit.mockImplementationOnce(() => {
      throw new GoogleSyncRateLimitError(42);
    });

    const res = await POST(
      new NextRequest("http://localhost/api/admin/testimonials/sync-google", {
        method: "POST",
      })
    );
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("42");
  });

  it("returns 503 GOOGLE_PLACES_NOT_CONFIGURED when unconfigured", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockIsGooglePlacesConfigured.mockReturnValueOnce(false);

    const res = await POST(
      new NextRequest("http://localhost/api/admin/testimonials/sync-google", {
        method: "POST",
      })
    );
    expect(res.status).toBe(503);
    await expect(res.json()).resolves.toMatchObject({
      code: "GOOGLE_PLACES_NOT_CONFIGURED",
      configured: false,
    });
  });

  it("returns 422 on invalid defaultCategory and 502 on upstream failure", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
    mockIsGooglePlacesConfigured.mockReturnValue(true);

    const badBodyRes = await POST(
      new NextRequest("http://localhost/api/admin/testimonials/sync-google", {
        method: "POST",
        body: JSON.stringify({ defaultCategory: "SEO" }),
      })
    );
    expect(badBodyRes.status).toBe(422);

    mockSyncGoogleReviews.mockRejectedValueOnce(
      new GooglePlacesUpstreamError("Google Places API returned HTTP 500.")
    );
    const upstreamRes = await POST(
      new NextRequest("http://localhost/api/admin/testimonials/sync-google", {
        method: "POST",
      })
    );
    expect(upstreamRes.status).toBe(502);

    mockSyncGoogleReviews.mockRejectedValueOnce(
      new GooglePlacesNotConfiguredError()
    );
    const notConfRes = await POST(
      new NextRequest("http://localhost/api/admin/testimonials/sync-google", {
        method: "POST",
      })
    );
    expect(notConfRes.status).toBe(503);
  });

  it("syncs with omitted body defaults and revalidates paths on success", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockIsGooglePlacesConfigured.mockReturnValueOnce(true);
    mockSyncGoogleReviews.mockResolvedValueOnce({
      created: 2,
      updated: 1,
      skipped: 0,
      syncedAt: "2026-12-08T12:00:00.000Z",
      placeName: "Weezard",
      items: [],
    });

    const res = await POST(
      new NextRequest("http://localhost/api/admin/testimonials/sync-google", {
        method: "POST",
      })
    );

    expect(res.status).toBe(200);
    expect(mockSyncGoogleReviews).toHaveBeenCalledWith({
      defaultCategory: "Website Design",
      autoApprove: false,
    });
    expect(mockRevalidatePublicTestimonialPaths).toHaveBeenCalledTimes(1);
  });
});
