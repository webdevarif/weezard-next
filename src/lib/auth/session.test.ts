import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockHeaders, mockRedirect, mockGetSession } = vi.hoisted(() => ({
  mockHeaders: vi.fn(),
  mockRedirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
  mockGetSession: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: mockHeaders,
}));

vi.mock("next/navigation", () => ({
  redirect: mockRedirect,
}));

vi.mock("./auth", () => ({
  getAuth: () => ({
    api: {
      getSession: mockGetSession,
    },
  }),
}));

import {
  AdminUnauthorizedError,
  getAdminSession,
  requireAdminSession,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "./session";

describe("admin session guards (AC-2, AC-3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHeaders.mockResolvedValue(new Headers({ "x-pathname": "/admin/pages?draft=1" }));
  });

  it("getAdminSession returns null when session is missing or role is not ADMIN", async () => {
    mockGetSession.mockResolvedValueOnce(null);
    expect(await getAdminSession()).toBeNull();

    mockGetSession.mockResolvedValueOnce({
      user: { id: "u1", role: "USER" },
      session: { id: "s1" },
    });
    expect(await getAdminSession()).toBeNull();
  });

  it("getAdminSession returns session when user has ADMIN role", async () => {
    const valid = {
      user: { id: "u1", role: "ADMIN", name: "Admin", email: "a@weezard.co" },
      session: { id: "s1" },
    };
    mockGetSession.mockResolvedValueOnce(valid);
    expect(await getAdminSession()).toEqual(valid);
  });

  it("requireAdminSession redirects when unauthenticated or non-ADMIN role", async () => {
    mockGetSession.mockResolvedValueOnce(null);
    await expect(requireAdminSession()).rejects.toThrow(
      "NEXT_REDIRECT:/admin/login?next=%2Fadmin%2Fpages%3Fdraft%3D1"
    );

    mockGetSession.mockResolvedValueOnce({
      user: { id: "u2", role: "USER" },
      session: { id: "s2" },
    });
    await expect(requireAdminSession("/admin/leads")).rejects.toThrow(
      "NEXT_REDIRECT:/admin/login?next=%2Fadmin%2Fleads"
    );
  });

  it("requireAdminApi disables cookie cache and throws AdminUnauthorizedError for missing or non-ADMIN sessions", async () => {
    mockGetSession.mockResolvedValueOnce(null);
    await expect(requireAdminApi()).rejects.toBeInstanceOf(
      AdminUnauthorizedError
    );

    mockGetSession.mockResolvedValueOnce({
      user: { id: "u2", role: "USER" },
      session: { id: "s2" },
    });
    await expect(requireAdminApi()).rejects.toBeInstanceOf(
      AdminUnauthorizedError
    );
    expect(mockGetSession).toHaveBeenCalledWith({
      headers: expect.any(Headers),
      query: { disableCookieCache: true },
    });
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it("unauthorizedAdminResponse returns HTTP 401 JSON", async () => {
    const res = unauthorizedAdminResponse();
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "Unauthorized" });
  });
});
