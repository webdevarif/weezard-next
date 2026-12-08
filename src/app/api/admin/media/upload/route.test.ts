import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MediaConfigError, MediaRateLimitError } from "@/lib/media/errors";

const {
  MockAdminUnauthorizedError,
  mockRequireAdminApi,
  mockEnforceRateLimit,
  mockGetCloudinary,
  mockIngest,
} = vi.hoisted(() => {
  class MockAdminUnauthorizedError extends Error {
    readonly status = 401;
    constructor(message = "Unauthorized") {
      super(message);
      this.name = "AdminUnauthorizedError";
    }
  }
  return {
    MockAdminUnauthorizedError,
    mockRequireAdminApi: vi.fn(),
    mockEnforceRateLimit: vi.fn(),
    mockGetCloudinary: vi.fn(),
    mockIngest: vi.fn(),
  };
});

vi.mock("@/lib/auth/session", () => ({
  AdminUnauthorizedError: MockAdminUnauthorizedError,
  requireAdminApi: mockRequireAdminApi,
  unauthorizedAdminResponse: (message = "Unauthorized") =>
    NextResponse.json({ error: message }, { status: 401 }),
}));

vi.mock("@/lib/media/rate-limit", () => ({
  enforceMediaUploadRateLimit: mockEnforceRateLimit,
}));

vi.mock("@/lib/media/cloudinary", () => ({
  getConfiguredCloudinary: mockGetCloudinary,
}));

vi.mock("@/lib/media/ingest", () => ({
  ingestImageBuffer: mockIngest,
}));

import { POST } from "./route";

describe("POST /api/admin/media/upload", () => {
  beforeEach(() => {
    mockRequireAdminApi.mockReset();
    mockEnforceRateLimit.mockReset();
    mockGetCloudinary.mockReset();
    mockIngest.mockReset();
  });

  it("returns 401 when unauthenticated (AC-5)", async () => {
    mockRequireAdminApi.mockRejectedValueOnce(new MockAdminUnauthorizedError());
    const req = new NextRequest("http://localhost/api/admin/media/upload", {
      method: "POST",
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 429 with Retry-After when rate limit is exceeded (AC-5)", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockEnforceRateLimit.mockImplementationOnce(() => {
      throw new MediaRateLimitError(42);
    });

    const req = new NextRequest("http://localhost/api/admin/media/upload", {
      method: "POST",
    });
    const res = await POST(req);

    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("42");
  });

  it("returns 503 when Cloudinary env vars are missing (AC-7)", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockGetCloudinary.mockImplementationOnce(() => {
      throw new MediaConfigError();
    });

    const req = new NextRequest("http://localhost/api/admin/media/upload", {
      method: "POST",
    });
    const res = await POST(req);
    expect(res.status).toBe(503);
  });

  it("uploads a valid PNG file and returns 201 with persisted MediaAsset (AC-1)", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    const fakeAsset = {
      id: "asset-1",
      publicId: "weezard/blog/hero-1234abcd",
      secureUrl: "https://res.cloudinary.com/demo/image/upload/hero.png",
      filename: "hero.png",
    };
    mockIngest.mockResolvedValueOnce(fakeAsset);

    const formData = new FormData();
    formData.append(
      "file",
      new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], "hero.png", {
        type: "image/png",
      })
    );
    formData.append("folder", "blog");
    formData.append("altText", "Blog hero");

    const req = new NextRequest("http://localhost/api/admin/media/upload", {
      method: "POST",
    });
    vi.spyOn(req, "formData").mockResolvedValueOnce(formData);
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(201);
    expect(json).toEqual({ item: fakeAsset });
    expect(mockIngest).toHaveBeenCalledWith(
      expect.objectContaining({
        rawFilename: "hero.png",
        folder: "blog",
        altText: "Blog hero",
        uploadedById: "admin-1",
      })
    );
  });

  it("returns 422 when file is missing and 413 when file exceeds 10 MB (AC-1)", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

    const missingForm = new FormData();
    const missingReq = new NextRequest("http://localhost/api/admin/media/upload", {
      method: "POST",
    });
    vi.spyOn(missingReq, "formData").mockResolvedValueOnce(missingForm);
    const missingRes = await POST(missingReq);
    expect(missingRes.status).toBe(422);

    const bigFile = new File([new Uint8Array([0x89, 0x50])], "huge.png", {
      type: "image/png",
    });
    Object.defineProperty(bigFile, "size", { value: 11 * 1024 * 1024 });
    const bigForm = new FormData();
    bigForm.append("file", bigFile);
    const bigReq = new NextRequest("http://localhost/api/admin/media/upload", {
      method: "POST",
    });
    vi.spyOn(bigReq, "formData").mockResolvedValueOnce(bigForm);
    const bigRes = await POST(bigReq);
    expect(bigRes.status).toBe(413);
  });
});
