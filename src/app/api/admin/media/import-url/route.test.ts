import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MediaValidationError } from "@/lib/media/errors";

const {
  MockAdminUnauthorizedError,
  mockRequireAdminApi,
  mockEnforceRateLimit,
  mockGetCloudinary,
  mockFetchRemote,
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
    mockFetchRemote: vi.fn(),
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

vi.mock("@/lib/media/ssrf", () => ({
  fetchSafeRemoteImage: mockFetchRemote,
}));

vi.mock("@/lib/media/ingest", () => ({
  ingestImageBuffer: mockIngest,
}));

import { POST } from "./route";

describe("POST /api/admin/media/import-url", () => {
  beforeEach(() => {
    mockRequireAdminApi.mockReset();
    mockEnforceRateLimit.mockReset();
    mockGetCloudinary.mockReset();
    mockFetchRemote.mockReset();
    mockIngest.mockReset();
  });

  it("returns 401 when unauthenticated (AC-5)", async () => {
    mockRequireAdminApi.mockRejectedValueOnce(new MockAdminUnauthorizedError());
    const req = new NextRequest("http://localhost/api/admin/media/import-url", {
      method: "POST",
      body: JSON.stringify({ url: "https://example.com/a.png" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("rejects non-https or SSRF-blocked URLs with 422 (AC-2)", async () => {
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });

    const httpReq = new NextRequest("http://localhost/api/admin/media/import-url", {
      method: "POST",
      body: JSON.stringify({ url: "http://127.0.0.1/test.png" }),
    });
    const httpRes = await POST(httpReq);
    expect(httpRes.status).toBe(422);

    mockFetchRemote.mockRejectedValueOnce(
      new MediaValidationError("Private or loopback IP addresses are not allowed.")
    );
    const ssrfReq = new NextRequest("http://localhost/api/admin/media/import-url", {
      method: "POST",
      body: JSON.stringify({ url: "https://127.0.0.1/test.png" }),
    });
    const ssrfRes = await POST(ssrfReq);
    expect(ssrfRes.status).toBe(422);
  });

  it("imports a valid remote https:// image and returns 201 (AC-2)", async () => {
    mockRequireAdminApi.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockFetchRemote.mockResolvedValueOnce({
      buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47]),
      filenameHint: "remote.png",
    });
    const fakeAsset = {
      id: "asset-2",
      publicId: "weezard/services/remote-abcd1234",
      secureUrl: "https://res.cloudinary.com/demo/image/upload/remote.png",
    };
    mockIngest.mockResolvedValueOnce(fakeAsset);

    const req = new NextRequest("http://localhost/api/admin/media/import-url", {
      method: "POST",
      body: JSON.stringify({
        url: "https://cdn.example.com/remote.png",
        folder: "services",
      }),
    });
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(201);
    expect(json).toEqual({ item: fakeAsset });
  });
});
