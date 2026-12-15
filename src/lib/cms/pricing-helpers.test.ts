import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockRevalidatePath } = vi.hoisted(() => ({
  mockRevalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

import {
  deriveAnnualBillingLabel,
  formatPricingCents,
  getCurrencyFractionDigits,
  parseMajorCurrencyToMinorUnits,
} from "./pricing-format";
import {
  getPublicPricingRevalidationPaths,
  revalidatePublicPricingPaths,
} from "./pricing-revalidate";
import { isReservedPricingSlug, RESERVED_PRICING_SLUGS } from "./pricing-slugs";

describe("pricing domain helpers (Spec 0008 AC-2, AC-3, AC-4, AC-6, AC-7)", () => {
  describe("isReservedPricingSlug", () => {
    it("recognizes all reserved pricing slugs regardless of case or surrounding whitespace", () => {
      for (const reserved of RESERVED_PRICING_SLUGS) {
        expect(isReservedPricingSlug(reserved)).toBe(true);
        expect(isReservedPricingSlug(`  ${reserved.toUpperCase()}  `)).toBe(true);
      }
      expect(isReservedPricingSlug("New")).toBe(true);
      expect(isReservedPricingSlug("EDIT")).toBe(true);
      expect(isReservedPricingSlug(" admin ")).toBe(true);
      expect(isReservedPricingSlug("Api")).toBe(true);
    });

    it("returns false for valid non-reserved pricing plan slugs", () => {
      expect(isReservedPricingSlug("starter")).toBe(false);
      expect(isReservedPricingSlug("growth-plus")).toBe(false);
      expect(isReservedPricingSlug("new-starter-plan")).toBe(false);
      expect(isReservedPricingSlug("admin-tier")).toBe(false);
      expect(isReservedPricingSlug("api-retainer")).toBe(false);
    });
  });

  describe("getPublicPricingRevalidationPaths & revalidatePublicPricingPaths", () => {
    let consoleWarnSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      mockRevalidatePath.mockReset();
      consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    });

    afterEach(() => {
      consoleWarnSpy.mockRestore();
    });

    it("computes localized home, /pricing, and /services paths across en/pt plus /admin/pricing", () => {
      expect(getPublicPricingRevalidationPaths()).toEqual([
        "/en",
        "/en/pricing",
        "/en/services",
        "/pt",
        "/pt/pricing",
        "/pt/services",
        "/admin/pricing",
      ]);
    });

    it("revalidates every affected path, ignores missing static generation store errors, and warns on unexpected errors", () => {
      revalidatePublicPricingPaths();
      expect(mockRevalidatePath).toHaveBeenCalledTimes(7);
      expect(mockRevalidatePath).toHaveBeenCalledWith("/en");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/en/pricing");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/en/services");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/pt");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/pt/pricing");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/pt/services");
      expect(mockRevalidatePath).toHaveBeenCalledWith("/admin/pricing");

      mockRevalidatePath.mockReset();
      mockRevalidatePath.mockImplementationOnce(() => {
        throw new Error("static generation store missing");
      });
      expect(() => revalidatePublicPricingPaths()).not.toThrow();
      expect(consoleWarnSpy).not.toHaveBeenCalled();

      mockRevalidatePath.mockImplementationOnce(() => {
        throw new Error("unexpected cache failure");
      });
      expect(() => revalidatePublicPricingPaths()).not.toThrow();
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Failed to revalidate path "/en"'),
        expect.any(Error)
      );
    });
  });

  describe("getCurrencyFractionDigits & formatPricingCents", () => {
    it("resolves minor unit fraction digits for 2-decimal, 0-decimal, 3-decimal, and invalid currencies", () => {
      expect(getCurrencyFractionDigits("USD")).toBe(2);
      expect(getCurrencyFractionDigits("eur")).toBe(2);
      expect(getCurrencyFractionDigits("JPY")).toBe(0);
      expect(getCurrencyFractionDigits("KWD")).toBe(3);
      expect(getCurrencyFractionDigits("INVALID")).toBe(2);
      expect(getCurrencyFractionDigits("US")).toBe(2);
    });

    it("formats USD/EUR whole vs fractional cents, JPY 0-decimal, and isStartingPrice cleanly", () => {
      expect(formatPricingCents(9900, "USD", false)).toBe("$99");
      expect(formatPricingCents(15000, "USD", true)).toBe("$150+");
      expect(formatPricingCents(19950, "EUR", false)).toBe("€199.50");
      expect(formatPricingCents(19950, "EUR", true)).toBe("€199.50+");
      expect(formatPricingCents(15000, "JPY", false)).toBe("¥15,000");
      expect(formatPricingCents(15000, "JPY", true)).toBe("¥15,000+");
      expect(formatPricingCents(0, "USD", false)).toBe("$0");
    });

    it("handles unknown or invalid currency codes and non-finite amounts with safe fallbacks", () => {
      // Invalid currency string normalizes to USD
      expect(formatPricingCents(9900, "bad-code", false)).toBe("$99");
      expect(formatPricingCents(Number.NaN, "USD", false)).toBe("$0");

      // If Intl.NumberFormat throws RangeError on an unknown 3-letter ISO code, it falls back to USD
      const originalNumberFormat = Intl.NumberFormat;
      const numberFormatSpy = vi
        .spyOn(Intl, "NumberFormat")
        .mockImplementation(function (
          locale?: string | string[],
          options?: Intl.NumberFormatOptions
        ) {
          if (options?.currency === "XYZ") {
            throw new RangeError("Invalid currency code : XYZ");
          }
          return new originalNumberFormat(locale, options);
        } as unknown as typeof Intl.NumberFormat);

      try {
        expect(getCurrencyFractionDigits("XYZ")).toBe(2);
        expect(formatPricingCents(12500, "XYZ", false)).toBe("$125");
      } finally {
        numberFormatSpy.mockRestore();
      }
    });
  });

  describe("deriveAnnualBillingLabel", () => {
    it("converts monthly billing labels into annual equivalents and preserves existing annual labels", () => {
      expect(deriveAnnualBillingLabel("/month")).toBe("/year");
      expect(deriveAnnualBillingLabel("/Month")).toBe("/Year");
      expect(deriveAnnualBillingLabel("per month")).toBe("per year");
      expect(deriveAnnualBillingLabel("billed monthly")).toBe("billed yearly");
      expect(deriveAnnualBillingLabel("Monthly")).toBe("Yearly");
      expect(deriveAnnualBillingLabel("/mo")).toBe("/year");
      expect(deriveAnnualBillingLabel("per mo")).toBe("per yr");
      expect(deriveAnnualBillingLabel("/year")).toBe("/year");
      expect(deriveAnnualBillingLabel("annual plan")).toBe("annual plan");
    });

    it("falls back to /year for empty, null, undefined, or non-monthly labels", () => {
      expect(deriveAnnualBillingLabel(undefined)).toBe("/year");
      expect(deriveAnnualBillingLabel(null)).toBe("/year");
      expect(deriveAnnualBillingLabel("   ")).toBe("/year");
      expect(deriveAnnualBillingLabel("one-time setup")).toBe("/year");
    });
  });

  describe("parseMajorCurrencyToMinorUnits", () => {
    it("converts major currency strings to integer minor units without floating-point drift", () => {
      expect(parseMajorCurrencyToMinorUnits("19.99", "USD")).toBe(1999);
      expect(parseMajorCurrencyToMinorUnits("0.1", "USD")).toBe(10);
      expect(parseMajorCurrencyToMinorUnits(".99", "USD")).toBe(99);
      expect(parseMajorCurrencyToMinorUnits("10.", "USD")).toBe(1000);
      expect(parseMajorCurrencyToMinorUnits("  199.50 ", "EUR")).toBe(19950);
      expect(parseMajorCurrencyToMinorUnits("19.9000", "USD")).toBe(1990);
      expect(parseMajorCurrencyToMinorUnits("0", "USD")).toBe(0);
    });

    it("handles 0-decimal currencies like JPY and rejects non-zero fractional decimals", () => {
      expect(parseMajorCurrencyToMinorUnits("15000", "JPY")).toBe(15000);
      expect(parseMajorCurrencyToMinorUnits("15000.00", "JPY")).toBe(15000);
      expect(parseMajorCurrencyToMinorUnits("15000.5", "JPY")).toBeNull();
      expect(parseMajorCurrencyToMinorUnits("0.01", "JPY")).toBeNull();
    });

    it("rejects excessive decimals, negative values, empty strings, and malformed numbers", () => {
      expect(parseMajorCurrencyToMinorUnits("19.999", "USD")).toBeNull();
      expect(parseMajorCurrencyToMinorUnits("-10", "USD")).toBeNull();
      expect(parseMajorCurrencyToMinorUnits("", "USD")).toBeNull();
      expect(parseMajorCurrencyToMinorUnits("   ", "USD")).toBeNull();
      expect(parseMajorCurrencyToMinorUnits("abc", "USD")).toBeNull();
      expect(parseMajorCurrencyToMinorUnits("12.34.56", "USD")).toBeNull();
      expect(parseMajorCurrencyToMinorUnits("1,000", "USD")).toBeNull();
    });
  });
});
