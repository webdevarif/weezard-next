import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockRevalidatePath } = vi.hoisted(() => ({
  mockRevalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

import {
  getPublicPortfolioRevalidationPaths,
  revalidatePublicPortfolioPaths,
} from "./portfolio-revalidate";
import {
  isReservedPortfolioSlug,
  RESERVED_PORTFOLIO_SLUGS,
} from "./portfolio-slugs";

describe("portfolio domain helpers (Spec 0009 AC-3, AC-4, AC-7)", () => {
  describe("isReservedPortfolioSlug", () => {
    it("recognizes all reserved portfolio slugs regardless of case or surrounding whitespace", () => {
      for (const reserved of RESERVED_PORTFOLIO_SLUGS) {
        expect(isReservedPortfolioSlug(reserved)).toBe(true);
        expect(isReservedPortfolioSlug(`  ${reserved.toUpperCase()}  `)).toBe(
          true
        );
      }
      expect(isReservedPortfolioSlug("New")).toBe(true);
      expect(isReservedPortfolioSlug("EDIT")).toBe(true);
      expect(isReservedPortfolioSlug(" admin ")).toBe(true);
      expect(isReservedPortfolioSlug("Api")).toBe(true);
    });

    it("returns false for normal non-reserved portfolio slugs", () => {
      expect(isReservedPortfolioSlug("finance-management-app")).toBe(false);
      expect(isReservedPortfolioSlug("new-branding-2026")).toBe(false);
      expect(isReservedPortfolioSlug("admin-dashboard-ui")).toBe(false);
      expect(isReservedPortfolioSlug("api-platform-redesign")).toBe(false);
      expect(isReservedPortfolioSlug("editorial-site")).toBe(false);
    });
  });

  describe("getPublicPortfolioRevalidationPaths & revalidatePublicPortfolioPaths", () => {
    let consoleWarnSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      mockRevalidatePath.mockReset();
      consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    });

    afterEach(() => {
      consoleWarnSpy.mockRestore();
    });

    it("computes localized home and /portfolio paths across en/pt plus /admin/portfolio when slug is omitted or blank", () => {
      expect(getPublicPortfolioRevalidationPaths()).toEqual([
        "/en",
        "/en/portfolio",
        "/pt",
        "/pt/portfolio",
        "/admin/portfolio",
      ]);

      expect(getPublicPortfolioRevalidationPaths("   ")).toEqual([
        "/en",
        "/en/portfolio",
        "/pt",
        "/pt/portfolio",
        "/admin/portfolio",
      ]);
    });

    it("includes normalized localized detail paths when slug is provided", () => {
      expect(
        getPublicPortfolioRevalidationPaths("  Finance-Management-App  ")
      ).toEqual([
        "/en",
        "/en/portfolio",
        "/en/portfolio/finance-management-app",
        "/pt",
        "/pt/portfolio",
        "/pt/portfolio/finance-management-app",
        "/admin/portfolio",
      ]);
    });

    it("revalidates every affected path, silently ignores missing static generation store errors, and warns on unexpected errors", () => {
      revalidatePublicPortfolioPaths("finance-management-app");
      expect(mockRevalidatePath).toHaveBeenCalledTimes(7);
      expect(mockRevalidatePath).toHaveBeenCalledWith("/en");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/en/portfolio");
      expect(mockRevalidatePath).toHaveBeenCalledWith(
        "/en/portfolio/finance-management-app"
      );
      expect(mockRevalidatePath).toHaveBeenCalledWith("/pt");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/pt/portfolio");
      expect(mockRevalidatePath).toHaveBeenCalledWith(
        "/pt/portfolio/finance-management-app"
      );
      expect(mockRevalidatePath).toHaveBeenCalledWith("/admin/portfolio");

      mockRevalidatePath.mockReset();
      mockRevalidatePath.mockImplementationOnce(() => {
        throw new Error("Invariant: static generation store missing");
      });
      expect(() => revalidatePublicPortfolioPaths()).not.toThrow();
      expect(mockRevalidatePath).toHaveBeenCalledTimes(5);
      expect(consoleWarnSpy).not.toHaveBeenCalled();

      mockRevalidatePath.mockReset();
      mockRevalidatePath.mockImplementationOnce(() => {
        throw new Error("unexpected cache failure");
      });
      expect(() =>
        revalidatePublicPortfolioPaths("finance-management-app")
      ).not.toThrow();
      expect(mockRevalidatePath).toHaveBeenCalledTimes(7);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Failed to revalidate path "/en"'),
        expect.any(Error)
      );
    });
  });
});
