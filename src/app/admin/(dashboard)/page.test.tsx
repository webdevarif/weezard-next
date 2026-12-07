import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

const { mockRequireAdminSession, mockCount } = vi.hoisted(() => ({
  mockRequireAdminSession: vi.fn(),
  mockCount: {
    page: vi.fn(),
    service: vi.fn(),
    blogPost: vi.fn(),
    portfolioItem: vi.fn(),
    testimonial: vi.fn(),
    lead: vi.fn(),
  },
}));

vi.mock("@/lib/auth/session", () => ({
  requireAdminSession: mockRequireAdminSession,
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    page: { count: mockCount.page },
    service: { count: mockCount.service },
    blogPost: { count: mockCount.blogPost },
    portfolioItem: { count: mockCount.portfolioItem },
    testimonial: { count: mockCount.testimonial },
    lead: { count: mockCount.lead },
  },
}));

import AdminOverviewPage from "./page";

describe("AdminOverviewPage (AC-3, AC-7)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireAdminSession.mockResolvedValue({
      user: { id: "u1", role: "ADMIN", name: "Admin", email: "a@weezard.co" },
      session: { id: "s1" },
    });
  });

  it("enforces requireAdminSession before querying Prisma and blocks unauthenticated renders", async () => {
    mockRequireAdminSession.mockRejectedValueOnce(
      new Error("NEXT_REDIRECT:/admin/login?next=%2Fadmin")
    );

    await expect(AdminOverviewPage()).rejects.toThrow(
      "NEXT_REDIRECT:/admin/login?next=%2Fadmin"
    );
    expect(mockCount.page).not.toHaveBeenCalled();
    expect(mockCount.lead).not.toHaveBeenCalled();
  });

  it("renders live counts and falls back to em dash when an individual query rejects", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    mockCount.page.mockResolvedValueOnce(8);
    mockCount.service.mockResolvedValueOnce(3);
    mockCount.blogPost.mockResolvedValueOnce(39);
    mockCount.portfolioItem.mockResolvedValueOnce(27);
    mockCount.testimonial.mockRejectedValueOnce(new Error("DB timeout"));
    mockCount.lead.mockResolvedValueOnce(2);

    const ui = await AdminOverviewPage();
    render(ui);

    expect(mockRequireAdminSession).toHaveBeenCalledWith("/admin");
    expect(screen.getByText("8")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("39")).toBeInTheDocument();
    expect(screen.getByText("27")).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(errorSpy).toHaveBeenCalled();

    errorSpy.mockRestore();
  });
});
