import { beforeEach, describe, expect, it, vi } from "vitest";

const mockRevalidatePath = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

import { getLeadRevalidationPaths, revalidateLeadPaths } from "./lead-revalidate";

describe("lead-revalidate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns /admin and /admin/leads plus optional /admin/leads/[id]", () => {
    expect(getLeadRevalidationPaths()).toEqual(["/admin", "/admin/leads"]);
    expect(getLeadRevalidationPaths("lead-123")).toEqual([
      "/admin",
      "/admin/leads",
      "/admin/leads/lead-123",
    ]);
  });

  it("revalidates paths and ignores static generation store missing errors", () => {
    mockRevalidatePath.mockImplementationOnce(() => {
      throw new Error("Invariant: static generation store missing");
    });

    expect(() => revalidateLeadPaths("lead-123")).not.toThrow();
    expect(mockRevalidatePath).toHaveBeenCalledTimes(3);
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(1, "/admin");
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(2, "/admin/leads");
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(
      3,
      "/admin/leads/lead-123"
    );
  });
});
