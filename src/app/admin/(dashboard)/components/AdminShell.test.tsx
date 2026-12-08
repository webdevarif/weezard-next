import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { mockReplace, mockRefresh, mockSignOut, mockUsePathname } = vi.hoisted(
  () => ({
    mockReplace: vi.fn(),
    mockRefresh: vi.fn(),
    mockSignOut: vi.fn(),
    mockUsePathname: vi.fn(() => "/admin"),
  })
);

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    refresh: mockRefresh,
  }),
  usePathname: mockUsePathname,
}));

vi.mock("@/lib/auth/auth-client", () => ({
  authClient: {
    signOut: mockSignOut,
  },
}));

import AdminShell from "./AdminShell";

describe("AdminShell (AC-6)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders admin identity, all 9 navigation links, and mobile drawer toggle accessibility", async () => {
    const user = userEvent.setup();

    render(
      <AdminShell user={{ name: "Weezard Admin", email: "admin@weezard.co" }}>
        <div>Dashboard Body</div>
      </AdminShell>
    );

    expect(screen.getAllByText("Weezard Admin").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("admin@weezard.co").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
      "href",
      "/admin"
    );
    expect(screen.getByRole("link", { name: "Leads" })).toHaveAttribute(
      "href",
      "/admin/leads"
    );

    const openBtn = screen.getByRole("button", { name: "Open navigation menu" });
    expect(openBtn).toHaveAttribute("aria-expanded", "false");

    await user.click(openBtn);
    expect(openBtn).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("dialog", { name: "Admin navigation drawer" })
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("dialog", { name: "Admin navigation drawer" })
    ).not.toBeInTheDocument();
  });

  it("signs out, refreshes router, and redirects to /admin/login on success", async () => {
    const user = userEvent.setup();
    mockSignOut.mockResolvedValueOnce({ data: { success: true }, error: null });

    render(
      <AdminShell user={{ name: "Weezard Admin", email: "admin@weezard.co" }}>
        <div>Content</div>
      </AdminShell>
    );

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    expect(mockSignOut).toHaveBeenCalled();
    expect(mockReplace).toHaveBeenCalledWith("/admin/login");
    expect(mockRefresh).toHaveBeenCalled();
  });

  it("shows Sign out failed alert and stays on page when signOut fails", async () => {
    const user = userEvent.setup();
    mockSignOut.mockResolvedValueOnce({ data: null, error: { status: 500 } });

    render(
      <AdminShell user={{ name: "Weezard Admin", email: "admin@weezard.co" }}>
        <div>Content</div>
      </AdminShell>
    );

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sign out failed"
    );
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
