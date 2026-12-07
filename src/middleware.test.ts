import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest, NextResponse } from "next/server";

const { mockGetSessionCookie, mockIntlMiddleware } = vi.hoisted(() => ({
  mockGetSessionCookie: vi.fn(),
  mockIntlMiddleware: vi.fn(() => NextResponse.next()),
}));

vi.mock("better-auth/cookies", () => ({
  getSessionCookie: mockGetSessionCookie,
}));

vi.mock("next-intl/middleware", () => ({
  default: () => mockIntlMiddleware,
}));

import middleware from "./middleware";

describe("admin middleware (AC-2, AC-6)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects unauthenticated protected /admin requests to /admin/login?next=... without calling next-intl", () => {
    mockGetSessionCookie.mockReturnValueOnce(null);
    const req = new NextRequest("http://localhost:3000/admin/pages?draft=1");

    const res = middleware(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/admin/login?next=%2Fadmin%2Fpages%3Fdraft%3D1"
    );
    expect(mockIntlMiddleware).not.toHaveBeenCalled();
  });

  it("allows unauthenticated public auth paths including trailing slash variants", () => {
    mockGetSessionCookie.mockReturnValue(null);

    for (const path of [
      "/admin/login",
      "/admin/login/",
      "/admin/forgot-password",
      "/admin/reset-password",
    ]) {
      const res = middleware(new NextRequest(`http://localhost:3000${path}`));
      expect(res.status).toBe(200);
      expect(res.headers.get("location")).toBeNull();
    }
  });

  it("does not redirect /admin/login when a stale session cookie is present (prevents redirect loop)", () => {
    mockGetSessionCookie.mockReturnValueOnce("stale-token");
    const req = new NextRequest("http://localhost:3000/admin/login");

    const res = middleware(req);

    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });

  it("delegates non-admin routes to next-intl middleware", () => {
    const req = new NextRequest("http://localhost:3000/en/about-us");
    middleware(req);
    expect(mockIntlMiddleware).toHaveBeenCalledWith(req);
  });
});
