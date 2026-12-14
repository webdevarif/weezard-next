import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockRevalidatePath } = vi.hoisted(() => ({
  mockRevalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

import {
  getPublicPageRevalidationPaths,
  revalidatePublicPagePaths,
} from "./page-revalidate";

describe("page-revalidate (Spec 0005 AC-3)", () => {
  let consoleWarnSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    mockRevalidatePath.mockReset();
    consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleWarnSpy.mockRestore();
  });

  it("returns locale root paths and /admin/pages for home slug", () => {
    expect(getPublicPageRevalidationPaths("home")).toEqual([
      "/en",
      "/pt",
      "/admin/pages",
    ]);
    expect(getPublicPageRevalidationPaths("  HOME  ")).toEqual([
      "/en",
      "/pt",
      "/admin/pages",
    ]);
  });

  it("returns localized slug paths and /admin/pages for non-home slugs", () => {
    expect(getPublicPageRevalidationPaths("summer-promo")).toEqual([
      "/en/summer-promo",
      "/pt/summer-promo",
      "/admin/pages",
    ]);
    expect(getPublicPageRevalidationPaths("  About-Us ")).toEqual([
      "/en/about-us",
      "/pt/about-us",
      "/admin/pages",
    ]);
  });

  it("calls revalidatePath for every affected path", () => {
    revalidatePublicPagePaths("home");
    expect(mockRevalidatePath).toHaveBeenCalledTimes(3);
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(1, "/en");
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(2, "/pt");
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(3, "/admin/pages");

    mockRevalidatePath.mockReset();

    revalidatePublicPagePaths("custom-landing");
    expect(mockRevalidatePath).toHaveBeenCalledTimes(3);
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(1, "/en/custom-landing");
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(2, "/pt/custom-landing");
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(3, "/admin/pages");
  });

  it("silently ignores missing static generation store errors and warns on unexpected errors", () => {
    mockRevalidatePath.mockImplementationOnce(() => {
      throw new Error("static generation store missing");
    });
    expect(() => revalidatePublicPagePaths("summer-promo")).not.toThrow();
    expect(consoleWarnSpy).not.toHaveBeenCalled();

    mockRevalidatePath.mockImplementationOnce(() => {
      throw new Error("unexpected cache error");
    });
    expect(() => revalidatePublicPagePaths("summer-promo")).not.toThrow();
    expect(consoleWarnSpy).toHaveBeenCalledWith(
      expect.stringContaining('Failed to revalidate path "/en/summer-promo"'),
      expect.any(Error)
    );
  });
});
