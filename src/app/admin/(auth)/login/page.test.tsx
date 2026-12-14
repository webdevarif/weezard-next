import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

const { mockGetAdminSession, mockRedirect } = vi.hoisted(() => ({
  mockGetAdminSession: vi.fn(),
  mockRedirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));

vi.mock("@/lib/auth/session", () => ({
  getAdminSession: mockGetAdminSession,
}));

vi.mock("next/navigation", () => ({
  redirect: mockRedirect,
  useRouter: () => ({
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("@/lib/auth/auth-client", () => ({
  authClient: {
    signIn: { email: vi.fn() },
  },
}));

import AdminLoginPage from "./page";

describe("AdminLoginPage (AC-1)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects already signed in admins to validated next destination", async () => {
    mockGetAdminSession.mockResolvedValueOnce({
      user: { id: "u1", role: "ADMIN" },
      session: { id: "s1" },
    });

    await expect(
      AdminLoginPage({
        searchParams: Promise.resolve({ next: "/admin/media" }),
      })
    ).rejects.toThrow("NEXT_REDIRECT:/admin/media");
  });

  it("renders LoginForm when unauthenticated", async () => {
    mockGetAdminSession.mockResolvedValueOnce(null);

    const ui = await AdminLoginPage({
      searchParams: Promise.resolve({ next: "/admin/pages" }),
    });
    render(ui);

    expect(
      screen.getByRole("heading", { name: "Sign in to Weezard Admin" })
    ).toBeInTheDocument();
  });
});
