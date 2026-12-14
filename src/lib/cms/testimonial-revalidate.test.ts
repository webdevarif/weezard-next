import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockRevalidatePath } = vi.hoisted(() => ({
  mockRevalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

import {
  getPublicTestimonialRevalidationPaths,
  revalidatePublicTestimonialPaths,
} from "./testimonial-revalidate";

describe("testimonial-revalidate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("computes locale home/reviews paths plus /admin/testimonials and /admin", () => {
    expect(getPublicTestimonialRevalidationPaths()).toEqual([
      "/en",
      "/en/reviews",
      "/pt",
      "/pt/reviews",
      "/admin/testimonials",
      "/admin",
    ]);
  });

  it("revalidates all paths and ignores static generation store missing errors", () => {
    mockRevalidatePath.mockImplementationOnce(() => {
      throw new Error("Invariant: static generation store missing");
    });

    expect(() => revalidatePublicTestimonialPaths()).not.toThrow();
    expect(mockRevalidatePath).toHaveBeenCalledTimes(6);
  });
});
