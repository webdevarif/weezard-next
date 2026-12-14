import { describe, expect, it } from "vitest";
import {
  minorUnitsToMajorInput,
  parseMajorCurrencyToMinorUnits,
  parsePricingApiError,
  suggestPricingSlug,
  validatePricingEditorForm,
} from "./pricing-editor-validation";
import { createInitialPricingFormValues } from "./types";

describe("pricing-editor-validation", () => {
  describe("suggestPricingSlug", () => {
    it("generates lowercase hyphenated slugs from plan names", () => {
      expect(suggestPricingSlug("Growth Plan Pro")).toBe("growth-plan-pro");
      expect(suggestPricingSlug("  Scale + Enterprise! ")).toBe("scale-enterprise");
    });
  });

  describe("minorUnitsToMajorInput & parseMajorCurrencyToMinorUnits", () => {
    it("converts USD/EUR/JPY minor units to clean major inputs and back without drift", () => {
      expect(minorUnitsToMajorInput(9900, "USD")).toBe("99");
      expect(minorUnitsToMajorInput(19950, "EUR")).toBe("199.50");
      expect(minorUnitsToMajorInput(1905, "USD")).toBe("19.05");
      expect(minorUnitsToMajorInput(15000, "JPY")).toBe("15000");
      expect(minorUnitsToMajorInput(0, "USD")).toBe("0");

      expect(parseMajorCurrencyToMinorUnits("99", "USD")).toBe(9900);
      expect(parseMajorCurrencyToMinorUnits("199.50", "EUR")).toBe(19950);
      expect(parseMajorCurrencyToMinorUnits("19.05", "USD")).toBe(1905);
      expect(parseMajorCurrencyToMinorUnits("15000", "JPY")).toBe(15000);
      expect(parseMajorCurrencyToMinorUnits("15000.5", "JPY")).toBeNull();
    });
  });

  describe("validatePricingEditorForm", () => {
    it("validates a complete plan and normalizes optional nullable fields", () => {
      const values = {
        ...createInitialPricingFormValues(undefined, 2),
        name: "Growth",
        slug: "  Growth  ",
        badge: "   ",
        description: "Built for scaling teams.",
        currency: "usd",
        monthlyPriceInput: "199.50",
        yearlyPriceInput: "1990",
        isStartingPrice: true,
        billingLabel: "/month",
        priceDisplay: "   ",
        features: ["  Unlimited pages  ", "Priority support"],
        ctaLabel: "Get Growth",
        ctaHref: "/contact-us",
        isHighlighted: true,
        sortOrderInput: "2",
        status: "PUBLISHED" as const,
      };

      const result = validatePricingEditorForm(values);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.payload).toEqual({
          name: "Growth",
          slug: "growth",
          badge: null,
          description: "Built for scaling teams.",
          currency: "USD",
          monthlyCents: 19950,
          yearlyCents: 199000,
          isStartingPrice: true,
          billingLabel: "/month",
          priceDisplay: null,
          features: ["Unlimited pages", "Priority support"],
          ctaLabel: "Get Growth",
          ctaHref: "/contact-us",
          isHighlighted: true,
          sortOrder: 2,
          status: "PUBLISHED",
        });
      }
    });

    it("rejects reserved slugs, invalid currency, unsafe ctaHref, empty features, and excessive decimals", () => {
      const values = {
        ...createInitialPricingFormValues(undefined, 0),
        name: "New",
        slug: "new",
        description: "Test",
        currency: "US",
        monthlyPriceInput: "19.999",
        yearlyPriceInput: "-10",
        billingLabel: "/month",
        features: ["   "],
        ctaLabel: "Click",
        ctaHref: "javascript:alert(1)",
        sortOrderInput: "-1",
      };

      const result = validatePricingEditorForm(values);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.fieldErrors.slug).toMatch(/reserved/i);
        expect(result.fieldErrors.currency).toBeTruthy();
        expect(result.fieldErrors.monthlyCents).toBeTruthy();
        expect(result.fieldErrors.yearlyCents).toBeTruthy();
        expect(result.fieldErrors["features.0"]).toBeTruthy();
        expect(result.fieldErrors.ctaHref).toBeTruthy();
        expect(result.fieldErrors.sortOrder).toBeTruthy();
      }
    });
  });

  describe("parsePricingApiError", () => {
    it("maps API slug conflict and field errors cleanly", () => {
      expect(
        parsePricingApiError('A pricing plan with slug "growth" already exists.')
      ).toEqual({
        slug: 'A pricing plan with slug "growth" already exists.',
      });

      expect(
        parsePricingApiError("ctaHref: Must be an http(s):// URL")
      ).toEqual({
        ctaHref: "Must be an http(s):// URL",
      });
    });
  });
});
