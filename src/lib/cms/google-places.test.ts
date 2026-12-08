import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockTestimonialFindUnique,
  mockTestimonialAggregate,
  mockTestimonialCreate,
  mockTestimonialUpdate,
} = vi.hoisted(() => ({
  mockTestimonialFindUnique: vi.fn(),
  mockTestimonialAggregate: vi.fn(),
  mockTestimonialCreate: vi.fn(),
  mockTestimonialUpdate: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    testimonial: {
      findUnique: mockTestimonialFindUnique,
      aggregate: mockTestimonialAggregate,
      create: mockTestimonialCreate,
      update: mockTestimonialUpdate,
    },
  },
}));

import {
  GooglePlacesNotConfiguredError,
  GooglePlacesUpstreamError,
  GoogleSyncRateLimitError,
  enforceGoogleSyncRateLimit,
  resetGoogleSyncRateLimitForTesting,
  syncGoogleReviews,
} from "./google-places";

const VALID_ENV = {
  GOOGLE_PLACES_API_KEY: "AIzaSySecretTestKey",
  GOOGLE_PLACE_ID: "ChIJN1t_tDeuEmsRUsoyG83frY4",
};

describe("google-places sync client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetGoogleSyncRateLimitForTesting();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("throws GooglePlacesNotConfiguredError lazily when env is missing or invalid", async () => {
    await expect(syncGoogleReviews({ env: {} })).rejects.toBeInstanceOf(
      GooglePlacesNotConfiguredError
    );
    await expect(
      syncGoogleReviews({
        env: { GOOGLE_PLACES_API_KEY: "key", GOOGLE_PLACE_ID: "../bad" },
      })
    ).rejects.toBeInstanceOf(GooglePlacesNotConfiguredError);
  });

  it("returns empty items cleanly when Google response has missing or empty reviews", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: VALID_ENV.GOOGLE_PLACE_ID,
          displayName: { text: "Weezard Agency" },
          reviews: [],
        }),
        { status: 200 }
      )
    );

    const result = await syncGoogleReviews({
      env: VALID_ENV,
      fetchImpl: fetchMock,
    });

    expect(fetchMock).toHaveBeenCalledWith(
      `https://places.googleapis.com/v1/places/${VALID_ENV.GOOGLE_PLACE_ID}`,
      expect.objectContaining({
        method: "GET",
        headers: {
          "X-Goog-Api-Key": VALID_ENV.GOOGLE_PLACES_API_KEY,
          "X-Goog-FieldMask": "id,displayName,rating,userRatingCount,reviews",
        },
      })
    );
    expect(result).toEqual({
      created: 0,
      updated: 0,
      skipped: 0,
      syncedAt: expect.any(String),
      placeName: "Weezard Agency",
      items: [],
    });
    expect(mockTestimonialCreate).not.toHaveBeenCalled();
  });

  it("returns empty items cleanly when Google response omits reviews (undefined)", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: VALID_ENV.GOOGLE_PLACE_ID,
          displayName: "Weezard Studio",
        }),
        { status: 200 }
      )
    );

    const result = await syncGoogleReviews({
      env: VALID_ENV,
      fetchImpl: fetchMock,
    });

    expect(result).toEqual({
      created: 0,
      updated: 0,
      skipped: 0,
      syncedAt: expect.any(String),
      placeName: "Weezard Studio",
      items: [],
    });
    expect(mockTestimonialFindUnique).not.toHaveBeenCalled();
    expect(mockTestimonialCreate).not.toHaveBeenCalled();
    expect(mockTestimonialUpdate).not.toHaveBeenCalled();
  });

  it("creates new PENDING reviews, skips blank quotes, validates avatars, uses deterministic hash fallback, and preserves admin fields on update", async () => {
    mockTestimonialAggregate.mockResolvedValueOnce({
      _max: { sortOrder: 4 },
    });
    // 1st review: existing -> update
    mockTestimonialFindUnique.mockResolvedValueOnce({ id: "existing-1" });
    mockTestimonialUpdate.mockResolvedValueOnce({
      id: "existing-1",
      source: "GOOGLE",
      externalId: "google:places/p1/reviews/r1",
      category: "Digital Marketing",
      authorName: "Alice Updated",
      authorRole: "CEO",
      companyName: "Acme",
      authorAvatarUrl: "https://lh3.googleusercontent.com/a/alice",
      rating: 5,
      quote: "Updated review text.",
      status: "APPROVED",
      isFeatured: true,
      sortOrder: 0,
      syncedAt: new Date("2026-12-08T12:00:00.000Z"),
      createdAt: new Date("2026-12-01T12:00:00.000Z"),
      updatedAt: new Date("2026-12-08T12:00:00.000Z"),
    });

    // 2nd review: blank quote -> skipped

    // 3rd review: no review.name (hash fallback), unsafe avatar -> null, rating clamped
    mockTestimonialFindUnique.mockResolvedValueOnce(null);
    mockTestimonialCreate.mockImplementationOnce(async ({ data }) => ({
      id: "created-1",
      ...data,
      createdAt: new Date("2026-12-08T12:00:00.000Z"),
      updatedAt: new Date("2026-12-08T12:00:00.000Z"),
    }));

    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          displayName: { text: "Weezard" },
          reviews: [
            {
              name: "places/p1/reviews/r1",
              rating: 5,
              originalText: { text: "Updated review text." },
              authorAttribution: {
                displayName: "Alice Updated",
                photoUri: "https://lh3.googleusercontent.com/a/alice",
              },
            },
            {
              name: "places/p1/reviews/r2",
              rating: 5,
              text: { text: "   " },
              authorAttribution: { displayName: "Blank Reviewer" },
            },
            {
              rating: 7,
              publishTime: "2026-12-01T00:00:00Z",
              text: { text: "Fallback hash review." },
              authorAttribution: {
                displayName: "Bob",
                photoUri: "javascript:alert(1)",
              },
            },
          ],
        }),
        { status: 200 }
      )
    );

    const result = await syncGoogleReviews({
      env: VALID_ENV,
      fetchImpl: fetchMock,
      defaultCategory: "Web Development",
      autoApprove: false,
    });

    expect(result.created).toBe(1);
    expect(result.updated).toBe(1);
    expect(result.skipped).toBe(1);
    expect(result.items).toHaveLength(2);

    // Existing row only updates upstream fields (preserving status/category/isFeatured/sortOrder/role/company)
    expect(mockTestimonialUpdate).toHaveBeenCalledWith({
      where: { id: "existing-1" },
      data: {
        authorName: "Alice Updated",
        authorAvatarUrl: "https://lh3.googleusercontent.com/a/alice",
        rating: 5,
        quote: "Updated review text.",
        syncedAt: expect.any(Date),
      },
    });

    // New row uses deterministic hash externalId, PENDING status, sequential sortOrder, null unsafe avatar
    expect(mockTestimonialCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({
        source: "GOOGLE",
        externalId: expect.stringMatching(/^google:hash:[a-f0-9]{64}$/),
        category: "Web Development",
        authorName: "Bob",
        authorRole: null,
        companyName: null,
        authorAvatarUrl: null,
        rating: 5,
        quote: "Fallback hash review.",
        status: "PENDING",
        isFeatured: false,
        sortOrder: 5,
        syncedAt: expect.any(Date),
      }),
    });
  });

  it("falls back to trimmed text.text when originalText.text is whitespace-only", async () => {
    mockTestimonialAggregate.mockResolvedValueOnce({
      _max: { sortOrder: 0 },
    });
    mockTestimonialFindUnique.mockResolvedValueOnce(null);
    mockTestimonialCreate.mockImplementationOnce(async ({ data }) => ({
      id: "created-ws",
      ...data,
      createdAt: new Date("2026-12-08T12:00:00.000Z"),
      updatedAt: new Date("2026-12-08T12:00:00.000Z"),
    }));

    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          displayName: { text: "Weezard" },
          reviews: [
            {
              name: "places/p1/reviews/r-ws",
              rating: 5,
              originalText: { text: "   " },
              text: { text: "  Great design and fast delivery!  " },
              authorAttribution: { displayName: "Clara" },
            },
          ],
        }),
        { status: 200 }
      )
    );

    const result = await syncGoogleReviews({
      env: VALID_ENV,
      fetchImpl: fetchMock,
    });

    expect(result.created).toBe(1);
    expect(result.skipped).toBe(0);
    expect(mockTestimonialCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({
        externalId: "google:places/p1/reviews/r-ws",
        quote: "Great design and fast delivery!",
      }),
    });
    expect(result.items[0]?.quote).toBe("Great design and fast delivery!");
  });

  it("creates new Google reviews with APPROVED status when autoApprove is true", async () => {
    mockTestimonialAggregate.mockResolvedValueOnce({
      _max: { sortOrder: null },
    });
    mockTestimonialFindUnique.mockResolvedValueOnce(null);
    mockTestimonialCreate.mockImplementationOnce(async ({ data }) => ({
      id: "created-approved",
      ...data,
      createdAt: new Date("2026-12-08T12:00:00.000Z"),
      updatedAt: new Date("2026-12-08T12:00:00.000Z"),
    }));

    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          displayName: { text: "Weezard" },
          reviews: [
            {
              name: "places/p1/reviews/r-auto",
              rating: 5,
              text: { text: "Auto approved review." },
              authorAttribution: { displayName: "Dana" },
            },
          ],
        }),
        { status: 200 }
      )
    );

    const result = await syncGoogleReviews({
      env: VALID_ENV,
      fetchImpl: fetchMock,
      autoApprove: true,
    });

    expect(result.created).toBe(1);
    expect(mockTestimonialCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({
        externalId: "google:places/p1/reviews/r-auto",
        status: "APPROVED",
        sortOrder: 0,
      }),
    });
    expect(result.items[0]?.status).toBe("APPROVED");
  });

  it("recovers from P2002 concurrent upsert race by updating the existing externalId row", async () => {
    mockTestimonialAggregate.mockResolvedValueOnce({
      _max: { sortOrder: 2 },
    });
    mockTestimonialFindUnique.mockResolvedValueOnce(null);

    const p2002Error = Object.assign(new Error("Unique constraint failed"), {
      code: "P2002",
    });
    mockTestimonialCreate.mockRejectedValueOnce(p2002Error);

    mockTestimonialUpdate.mockResolvedValueOnce({
      id: "raced-existing-1",
      source: "GOOGLE",
      externalId: "google:places/p1/reviews/r-race",
      category: "Website Design",
      authorName: "Evan",
      authorRole: null,
      companyName: null,
      authorAvatarUrl: "https://lh3.googleusercontent.com/a/evan",
      rating: 4,
      quote: "Concurrent race review.",
      status: "APPROVED",
      isFeatured: true,
      sortOrder: 1,
      syncedAt: new Date("2026-12-08T12:00:00.000Z"),
      createdAt: new Date("2026-12-07T12:00:00.000Z"),
      updatedAt: new Date("2026-12-08T12:00:00.000Z"),
    });

    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          displayName: { text: "Weezard" },
          reviews: [
            {
              name: "places/p1/reviews/r-race",
              rating: 4,
              originalText: { text: "Concurrent race review." },
              authorAttribution: {
                displayName: "Evan",
                photoUri: "https://lh3.googleusercontent.com/a/evan",
              },
            },
          ],
        }),
        { status: 200 }
      )
    );

    const result = await syncGoogleReviews({
      env: VALID_ENV,
      fetchImpl: fetchMock,
    });

    expect(result.created).toBe(0);
    expect(result.updated).toBe(1);
    expect(result.skipped).toBe(0);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.id).toBe("raced-existing-1");
    expect(mockTestimonialUpdate).toHaveBeenCalledWith({
      where: { externalId: "google:places/p1/reviews/r-race" },
      data: {
        authorName: "Evan",
        authorAvatarUrl: "https://lh3.googleusercontent.com/a/evan",
        rating: 4,
        quote: "Concurrent race review.",
        syncedAt: expect.any(Date),
      },
    });
  });

  it("scrubs API key from upstream network errors and throws GooglePlacesUpstreamError on HTTP 500", async () => {
    const fetchNetworkError = vi
      .fn()
      .mockRejectedValueOnce(
        new Error(`Request failed with key ${VALID_ENV.GOOGLE_PLACES_API_KEY}`)
      );

    let caughtNet: Error | undefined;
    try {
      await syncGoogleReviews({ env: VALID_ENV, fetchImpl: fetchNetworkError });
    } catch (err) {
      caughtNet = err as Error;
    }
    expect(caughtNet).toBeInstanceOf(GooglePlacesUpstreamError);
    expect(caughtNet?.message).not.toContain(VALID_ENV.GOOGLE_PLACES_API_KEY);
    expect(caughtNet?.message).toContain("[REDACTED]");

    const fetch500 = vi
      .fn()
      .mockResolvedValueOnce(new Response("Upstream error", { status: 500 }));
    await expect(
      syncGoogleReviews({ env: VALID_ENV, fetchImpl: fetch500 })
    ).rejects.toBeInstanceOf(GooglePlacesUpstreamError);
  });

  it("enforces sliding window rate limit on enforceGoogleSyncRateLimit", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-08T00:00:00Z"));

    const req = new Request("http://localhost/api/admin/testimonials/sync-google", {
      headers: { "x-forwarded-for": "198.51.100.5" },
    });

    for (let i = 0; i < 10; i++) {
      expect(() => enforceGoogleSyncRateLimit("admin-1", req)).not.toThrow();
    }

    try {
      enforceGoogleSyncRateLimit("admin-1", req);
      expect.unreachable("Expected GoogleSyncRateLimitError");
    } catch (error) {
      expect(error).toBeInstanceOf(GoogleSyncRateLimitError);
      const rateErr = error as GoogleSyncRateLimitError;
      expect(rateErr.status).toBe(429);
      expect(rateErr.headers["Retry-After"]).toBe("60");
    }

    vi.advanceTimersByTime(60_001);
    expect(() => enforceGoogleSyncRateLimit("admin-1", req)).not.toThrow();
  });
});
