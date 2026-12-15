import { describe, expect, it } from "vitest";
import {
  formatPricingZodError,
  normalizePricingFeatures,
  pricingPlanCreateSchema,
  pricingPlanUpdateSchema,
  pricingQuerySchema,
  pricingReorderSchema,
  toPricingPlanDto,
} from "./pricing";

describe("pricing validation schemas (Spec 0008 AC-1..AC-4)", () => {
  describe("pricingQuerySchema", () => {
    it("parses valid q, status, and highlighted filters while normalizing empty values to undefined", () => {
      expect(pricingQuerySchema.parse({})).toEqual({
        q: undefined,
        status: undefined,
        highlighted: undefined,
      });

      expect(
        pricingQuerySchema.parse({
          q: "  growth  ",
          status: "PUBLISHED",
          highlighted: "true",
        })
      ).toEqual({
        q: "growth",
        status: "PUBLISHED",
        highlighted: true,
      });

      expect(
        pricingQuerySchema.parse({
          q: "   ",
          highlighted: "FALSE",
        })
      ).toEqual({
        q: undefined,
        status: undefined,
        highlighted: false,
      });

      expect(pricingQuerySchema.parse({ highlighted: true }).highlighted).toBe(
        true
      );
      expect(
        pricingQuerySchema.parse({ highlighted: "   " }).highlighted
      ).toBeUndefined();
    });

    it("rejects invalid status, invalid highlighted strings, and overly long queries", () => {
      expect(pricingQuerySchema.safeParse({ status: "UNKNOWN" }).success).toBe(
        false
      );
      expect(
        pricingQuerySchema.safeParse({ highlighted: "maybe" }).success
      ).toBe(false);
      expect(
        pricingQuerySchema.safeParse({ q: "a".repeat(121) }).success
      ).toBe(false);
    });
  });

  describe("pricingPlanCreateSchema", () => {
    const validInput = {
      name: "  Growth Plan  ",
      slug: "  Growth-Plan  ",
      description: "  Ideal for growing businesses.  ",
      monthlyCents: 19900,
      billingLabel: "  /month  ",
      features: ["  Custom design  ", " SEO setup "],
      ctaLabel: "  Get Growth  ",
      ctaHref: "/contact-us",
    };

    it("applies defaults, lowercases slug, uppercases currency, trims features, and normalizes empty optional strings to null", () => {
      const parsed = pricingPlanCreateSchema.parse({
        ...validInput,
        badge: "   ",
        priceDisplay: "",
        currency: " eur ",
      });

      expect(parsed).toEqual({
        name: "Growth Plan",
        slug: "growth-plan",
        badge: null,
        description: "Ideal for growing businesses.",
        monthlyCents: 19900,
        isStartingPrice: false,
        priceDisplay: null,
        currency: "EUR",
        billingLabel: "/month",
        features: ["Custom design", "SEO setup"],
        ctaLabel: "Get Growth",
        ctaHref: "/contact-us",
        isHighlighted: false,
        status: "PUBLISHED",
      });

      const defaultsParsed = pricingPlanCreateSchema.parse(validInput);
      expect(defaultsParsed.currency).toBe("USD");
      expect(defaultsParsed.isStartingPrice).toBe(false);
      expect(defaultsParsed.isHighlighted).toBe(false);
      expect(defaultsParsed.status).toBe("PUBLISHED");
    });

    it("enforces currency 3-letter ISO format, features 1..30 trimmed items, and safeHrefOrAssetSchema on ctaHref", () => {
      expect(
        pricingPlanCreateSchema.safeParse({
          ...validInput,
          currency: "US",
        }).success
      ).toBe(false);
      expect(
        pricingPlanCreateSchema.safeParse({
          ...validInput,
          currency: "US1",
        }).success
      ).toBe(false);

      expect(
        pricingPlanCreateSchema.safeParse({
          ...validInput,
          features: [],
        }).success
      ).toBe(false);
      expect(
        pricingPlanCreateSchema.safeParse({
          ...validInput,
          features: ["   "],
        }).success
      ).toBe(false);
      expect(
        pricingPlanCreateSchema.safeParse({
          ...validInput,
          features: Array.from({ length: 31 }, (_, i) => `Feature ${i + 1}`),
        }).success
      ).toBe(false);
      expect(
        pricingPlanCreateSchema.safeParse({
          ...validInput,
          features: Array.from({ length: 30 }, (_, i) => `Feature ${i + 1}`),
        }).success
      ).toBe(true);

      // Safe ctaHref variants
      expect(
        pricingPlanCreateSchema.safeParse({
          ...validInput,
          ctaHref: "https://weezard.com/contact",
        }).success
      ).toBe(true);
      expect(
        pricingPlanCreateSchema.safeParse({
          ...validInput,
          ctaHref: "#pricing",
        }).success
      ).toBe(true);

      // Unsafe ctaHref variants rejected
      for (const unsafeHref of [
        "javascript:alert(1)",
        "vbscript:msgbox(1)",
        "data:text/html,<script>alert(1)</script>",
        "//evil.com/phish",
      ]) {
        expect(
          pricingPlanCreateSchema.safeParse({
            ...validInput,
            ctaHref: unsafeHref,
          }).success
        ).toBe(false);
      }

      // Max lengths on optional normalized text
      expect(
        pricingPlanCreateSchema.safeParse({
          ...validInput,
          badge: "a".repeat(61),
        }).success
      ).toBe(false);
      expect(
        pricingPlanCreateSchema.safeParse({
          ...validInput,
          priceDisplay: "1".repeat(41),
        }).success
      ).toBe(false);
    });
  });

  describe("pricingPlanUpdateSchema", () => {
    it("is strict, omits top-level defaults on partial updates, and normalizes '' -> null on badge and priceDisplay", () => {
      const partial = pricingPlanUpdateSchema.parse({
        name: "  Scale Pro  ",
        slug: "  SCALE-PRO  ",
        badge: "",
        priceDisplay: "   ",
        currency: "gbp",
      });

      expect(partial).toEqual({
        name: "Scale Pro",
        slug: "scale-pro",
        badge: null,
        priceDisplay: null,
        currency: "GBP",
      });

      expect(partial).not.toHaveProperty("status");
      expect(partial).not.toHaveProperty("isHighlighted");
      expect(partial).not.toHaveProperty("isStartingPrice");
      expect(partial).not.toHaveProperty("sortOrder");

      expect(
        pricingPlanUpdateSchema.safeParse({ extraUnknownKey: "nope" }).success
      ).toBe(false);
      expect(
        pricingPlanUpdateSchema.safeParse({ ctaHref: "//evil.com" }).success
      ).toBe(false);
      expect(
        pricingPlanUpdateSchema.safeParse({ ctaHref: "javascript:void(0)" })
          .success
      ).toBe(false);
    });
  });

  describe("pricingReorderSchema", () => {
    it("accepts a unique non-empty orderedIds array", () => {
      expect(
        pricingReorderSchema.parse({
          orderedIds: [" plan-1 ", "plan-2", "plan-3"],
        })
      ).toEqual({
        orderedIds: ["plan-1", "plan-2", "plan-3"],
      });
    });

    it("rejects empty arrays, empty IDs, duplicate IDs, and unknown keys", () => {
      expect(pricingReorderSchema.safeParse({ orderedIds: [] }).success).toBe(
        false
      );
      expect(
        pricingReorderSchema.safeParse({ orderedIds: ["plan-1", "   "] }).success
      ).toBe(false);
      expect(
        pricingReorderSchema.safeParse({
          orderedIds: ["plan-1", "plan-2", "plan-1"],
        }).success
      ).toBe(false);
      expect(
        pricingReorderSchema.safeParse({
          orderedIds: ["plan-1"],
          extra: true,
        }).success
      ).toBe(false);
    });
  });

  describe("formatPricingZodError & DTO helpers", () => {
    it("formats path-scoped and root-level Zod issues concisely", () => {
      const result = pricingPlanUpdateSchema.safeParse({
        currency: "X",
        unknownField: 123,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const formatted = formatPricingZodError(result.error);
        expect(formatted).toContain("currency:");
        expect(formatted).toContain("Unrecognized key");
      }
    });

    it("normalizes features arrays and maps PricingPlan records to PricingPlanDto", () => {
      expect(normalizePricingFeatures("not-an-array")).toEqual([]);
      expect(
        normalizePricingFeatures(["  Item 1 ", "", 123, "Item 2"])
      ).toEqual(["Item 1", "Item 2"]);

      const dto = toPricingPlanDto({
        id: "plan-1",
        slug: "starter",
        name: "Starter",
        badge: null,
        description: "Desc",
        monthlyCents: 9900,
        yearlyCents: null,
        isStartingPrice: false,
        priceDisplay: null,
        currency: "USD",
        billingLabel: "/month",
        features: ["  A  ", "B"],
        ctaLabel: "Go",
        ctaHref: "/contact-us",
        isHighlighted: false,
        sortOrder: 0,
        status: "PUBLISHED",
        createdAt: new Date("2026-12-08T00:00:00.000Z"),
        updatedAt: new Date("2026-12-08T01:00:00.000Z"),
      });

      expect(dto.features).toEqual(["A", "B"]);
      expect(dto.createdAt).toBe("2026-12-08T00:00:00.000Z");
      expect(dto.updatedAt).toBe("2026-12-08T01:00:00.000Z");
    });
  });
});
