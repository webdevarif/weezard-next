import { describe, expect, it } from "vitest";
import { SEED_PAGES } from "@/lib/seed-data/pages";
import type { FaqDataProps } from "@/app/[locale]/components/sections/Faq/types";
import type { PricingSectionDataProps } from "@/app/[locale]/components/sections/Pricing/types";
import {
  adaptAboutUsSections,
  adaptBlogSections,
  adaptContactUsSections,
  adaptFaqData,
  adaptHomeSections,
  adaptPortfolioSections,
  adaptPricingPlans,
  adaptPricingSections,
  adaptPricingTiers,
  adaptPromoBanner,
  adaptReviewsSections,
  adaptServicesOverviewSections,
  buildPageMetadata,
  getTemplateFooterVariant,
  parseStatCounterValue,
} from "./page-adapters";
import type { SeedPricingPlan } from "@/lib/seed-data";

describe("page-adapters (Spec 0005 AC-6, AC-7)", () => {
  describe("getTemplateFooterVariant", () => {
    it("maps each template key to its expected BaseLayout footerVariant", () => {
      expect(getTemplateFooterVariant("home")).toBe("default");
      expect(getTemplateFooterVariant("reviews")).toBe("mobile-secondary");
      expect(getTemplateFooterVariant("services")).toBe("mobile-secondary");

      for (const key of [
        "about-us",
        "contact-us",
        "pricing",
        "blog",
        "portfolio",
        "unknown-template",
      ]) {
        expect(getTemplateFooterVariant(key)).toBe("secondary");
      }
    });
  });

  describe("parseStatCounterValue", () => {
    it("parses numeric values and formatted stat strings into target, prefix, suffix, and decimals", () => {
      expect(parseStatCounterValue("250+")).toEqual({
        targetValue: 250,
        prefix: "",
        suffix: "+",
        decimals: 0,
        display: "250+",
      });

      expect(parseStatCounterValue("98%")).toEqual({
        targetValue: 98,
        prefix: "",
        suffix: "%",
        decimals: 0,
        display: "98%",
      });

      expect(parseStatCounterValue("3.2x")).toEqual({
        targetValue: 3.2,
        prefix: "",
        suffix: "x",
        decimals: 1,
        display: "3.2x",
      });

      expect(parseStatCounterValue("$1,250+")).toEqual({
        targetValue: 1250,
        prefix: "$",
        suffix: "+",
        decimals: 0,
        display: "$1,250+",
      });

      expect(parseStatCounterValue(4.95, "/5")).toEqual({
        targetValue: 4.95,
        prefix: "",
        suffix: "/5",
        decimals: 2,
        display: "4.95/5",
      });
    });

    it("falls back safely for non-numeric stat strings", () => {
      expect(parseStatCounterValue("Fast", "!")).toEqual({
        targetValue: 0,
        prefix: "",
        suffix: "!",
        decimals: 0,
        display: "Fast!",
      });
    });
  });

  describe("adaptFaqData", () => {
    const defaultFaqs: FaqDataProps = {
      title: "Default FAQ Title",
      info: "Default info",
      categories: [
        {
          name: "General",
          slug: "general",
          items: [{ title: "Default Q?", content: "Default A." }],
        },
      ],
    };

    it("returns defaults when faqs or faqs.items is missing or empty", () => {
      expect(adaptFaqData(undefined, defaultFaqs)).toBe(defaultFaqs);
      expect(adaptFaqData({ title: "Custom", items: [] }, defaultFaqs)).toBe(
        defaultFaqs
      );
    });

    it("groups flat FAQ items by category and respects explicit category ordering", () => {
      const adapted = adaptFaqData(
        {
          title: "Custom FAQs",
          subtitle: "Custom subtitle",
          categories: ["Billing", "Setup"],
          items: [
            { question: "Setup Q1?", answer: "Setup A1.", category: "Setup" },
            {
              question: "Billing Q1?",
              answer: "Billing A1.",
              category: "Billing",
            },
            { question: "Extra Q?", answer: "Extra A." },
          ],
        },
        defaultFaqs
      );

      expect(adapted.title).toBe("Custom FAQs");
      expect(adapted.info).toBe("Custom subtitle");
      expect(adapted.categories.map((c) => c.name)).toEqual([
        "Billing",
        "Setup",
        "General",
      ]);
      expect(adapted.categories[0]).toEqual({
        name: "Billing",
        slug: "billing",
        items: [{ title: "Billing Q1?", content: "Billing A1." }],
      });
    });
  });

  describe("adaptPricingTiers", () => {
    const defaults: PricingSectionDataProps = {
      header: {
        caption: "PRICING",
        title: "Default Pricing",
        content: "Default content",
      },
      list: [
        {
          title: "Default Tier",
          info: "Default info",
          price: "$99",
          features: {
            checkColor: "#2196F3",
            secondaryColor: "#FAFAFA",
            items: [{ text: "Feature 1" }],
          },
          actionButton: { label: "Go", href: "/contact-us" },
        },
      ],
    };

    it("keeps default list and overrides header when tiers are empty or undefined", () => {
      const adapted = adaptPricingTiers(undefined, defaults, {
        title: "CMS Pricing",
        content: "CMS Content",
      });
      expect(adapted.header?.title).toBe("CMS Pricing");
      expect(adapted.header?.content).toBe("CMS Content");
      expect(adapted.header?.caption).toBe("PRICING");
      expect(adapted.list).toEqual(defaults.list);
    });

    it("maps CMS pricingTierSummarySchema[] with featured/scale styling and CTA defaults", () => {
      const adapted = adaptPricingTiers(
        [
          {
            name: "Starter",
            priceDisplay: "$99",
            features: ["1 Page"],
          },
          {
            name: "Growth",
            description: "Most popular",
            priceDisplay: "$299",
            features: ["5 Pages", "SEO"],
            isHighlighted: true,
          },
          {
            name: "Scale",
            priceDisplay: "$599",
            features: ["Unlimited"],
            ctaLabel: "Book Call",
            ctaHref: "/contact-us",
          },
        ],
        defaults
      );

      expect(adapted.list).toBeDefined();
      const list = adapted.list!;
      expect(list).toHaveLength(3);
      expect(list[0].isFeatured).toBe(false);
      expect(list[0].features.checkColor).toBe("#2196F3");
      expect(list[0].actionButton).toEqual({
        label: "Talk to us",
        href: "/contact-us",
      });

      expect(list[1].isFeatured).toBe(true);
      expect(list[1].features.checkColor).toBe("#EAD53F");
      expect(list[1].features.secondaryColor).toBe("#092856");
      expect(list[1].actionButton?.label).toBe("Get Growth Package");

      expect(list[2].features.checkColor).toBe("#A93CFF");
      expect(list[2].actionButton).toEqual({
        label: "Book Call",
        href: "/contact-us",
      });
    });

    it("respects explicit isHighlighted: false on Growth and forwards slug, badge, and billingLabel", () => {
      const adapted = adaptPricingTiers(
        [
          {
            slug: "growth",
            name: "Growth",
            badge: "Custom Badge",
            priceDisplay: "$199",
            billingLabel: "/mo",
            features: ["SEO"],
            isHighlighted: false,
          },
        ],
        defaults
      );
      expect(adapted.list?.[0]).toMatchObject({
        slug: "growth",
        badge: "Custom Badge",
        billingLabel: "/mo",
        isFeatured: false,
      });
    });
  });

  describe("adaptPricingPlans (Spec 0008 AC-7)", () => {
    const defaults: PricingSectionDataProps = {
      header: {
        caption: "PRICING",
        title: "Default Pricing",
        content: "Default content",
      },
      list: [
        {
          title: "Fallback Tier",
          info: "Fallback info",
          price: "$99",
          features: {
            checkColor: "#2196F3",
            secondaryColor: "#FAFAFA",
            items: [{ text: "Fallback Feature" }],
          },
          actionButton: { label: "Go", href: "/contact-us" },
        },
      ],
    };

    const samplePlan: SeedPricingPlan = {
      slug: "growth",
      name: "Growth Renamed",
      badge: "Most Popular",
      description: "Ideal for scaling",
      monthlyCents: 15000,
      yearlyCents: 150000,
      isStartingPrice: true,
      priceDisplay: "$150+",
      currency: "USD",
      billingLabel: "/month",
      features: ["Custom Website", "SEO Setup"],
      ctaLabel: "Get Growth",
      ctaHref: "/contact-us",
      isHighlighted: true,
      sortOrder: 0,
      status: "PUBLISHED",
    };

    it("delegates to adaptPricingTiers(fallbackTiers) only when pricingPlans is undefined", () => {
      const adapted = adaptPricingPlans(
        undefined,
        defaults,
        { title: "Live Header" },
        [{ name: "Legacy Tier", priceDisplay: "$49", features: ["Legacy"] }]
      );
      expect(adapted.header?.title).toBe("Live Header");
      expect(adapted.list).toHaveLength(1);
      expect(adapted.list?.[0].title).toBe("Legacy Tier");
    });

    it("renders 0 cards when pricingPlans is [] instead of falling back to defaults or fallbackTiers", () => {
      const adapted = adaptPricingPlans(
        [],
        defaults,
        { title: "Live Header" },
        [{ name: "Legacy Tier", priceDisplay: "$49", features: ["Legacy"] }]
      );
      expect(adapted.header?.title).toBe("Live Header");
      expect(adapted.list).toEqual([]);
    });

    it("maps SeedPricingPlan[] including badge, billingLabel, isStartingPrice, yearlyPrice, yearlyBillingLabel, and explicit isHighlighted", () => {
      const adapted = adaptPricingPlans(
        [
          samplePlan,
          {
            ...samplePlan,
            slug: "scale",
            name: "Scale",
            badge: null,
            monthlyCents: 15000,
            yearlyCents: null,
            isStartingPrice: false,
            priceDisplay: "",
            currency: "JPY",
            billingLabel: "per month",
            isHighlighted: false,
            sortOrder: 1,
          },
        ],
        defaults
      );

      expect(adapted.list).toHaveLength(2);
      expect(adapted.list?.[0]).toMatchObject({
        slug: "growth",
        title: "Growth Renamed",
        badge: "Most Popular",
        price: "$150+",
        billingLabel: "/month",
        isStartingPrice: true,
        yearlyPrice: "$1,500+",
        yearlyBillingLabel: "/year",
        isFeatured: true,
      });
      expect(adapted.list?.[1]).toMatchObject({
        slug: "scale",
        title: "Scale",
        badge: null,
        price: "¥15,000",
        billingLabel: "per month",
        isStartingPrice: false,
        yearlyPrice: null,
        yearlyBillingLabel: null,
        isFeatured: false,
      });
      expect(adapted.list?.[1].features.checkColor).toBe("#A93CFF");
    });
  });

  describe("adaptPromoBanner", () => {
    const defaultPromo = {
      title: "Default Promo",
      description: "Default description",
      variant: "center" as const,
      primaryButton: { label: "Start", href: "/contact-us" },
    };

    it("returns defaults when promo is undefined and maps CMS cta to primaryButton", () => {
      expect(adaptPromoBanner(undefined, defaultPromo)).toBe(defaultPromo);

      const adapted = adaptPromoBanner(
        {
          title: "Ready to Launch?",
          subtitle: "Fallback subtitle",
          cta: { label: "Talk Now", href: "/pricing" },
        },
        defaultPromo
      );

      expect(adapted).toEqual({
        ...defaultPromo,
        title: "Ready to Launch?",
        description: "Fallback subtitle",
        primaryButton: { label: "Talk Now", href: "/pricing" },
      });
    });
  });

  describe("buildPageMetadata", () => {
    const fallback = {
      title: "Fallback Title",
      description: "Fallback Desc",
      path: "/custom-page",
      locale: "en",
      ogImage: "/seed-assets/fallback.png",
    };

    it("uses fallback metadata when page is null and overrides with CMS SEO fields when present", () => {
      const fromNull = buildPageMetadata(null, fallback);
      expect(fromNull.title).toBe("Fallback Title");
      expect(fromNull.description).toBe("Fallback Desc");

      const fromCms = buildPageMetadata(
        {
          slug: "custom-page",
          title: "CMS Page Title",
          templateKey: "about-us",
          seoTitle: "CMS SEO Title",
          seoDescription: "CMS SEO Description",
          ogImageUrl: "https://cdn.example.com/cms-og.png",
          sections: {},
        },
        fallback
      );

      expect(fromCms.title).toBe("CMS SEO Title");
      expect(fromCms.description).toBe("CMS SEO Description");
      expect(fromCms.openGraph?.images).toEqual([
        expect.objectContaining({
          url: "https://cdn.example.com/cms-og.png",
        }),
      ]);
    });
  });

  describe("per-template section adapters", () => {
    it("parses valid seeded sections for all 8 templates and returns null on invalid input", () => {
      const bySlug = (slug: string) =>
        SEED_PAGES.find((p) => p.slug === slug)!.sections;

      expect(adaptHomeSections(bySlug("home"))).not.toBeNull();
      expect(adaptAboutUsSections(bySlug("about-us"))).not.toBeNull();
      expect(adaptContactUsSections(bySlug("contact-us"))).not.toBeNull();
      expect(adaptPricingSections(bySlug("pricing"))).not.toBeNull();
      expect(adaptBlogSections(bySlug("blog"))).not.toBeNull();
      expect(adaptPortfolioSections(bySlug("portfolio"))).not.toBeNull();
      expect(adaptReviewsSections(bySlug("reviews"))).not.toBeNull();
      expect(adaptServicesOverviewSections(bySlug("services"))).not.toBeNull();

      expect(adaptHomeSections(undefined)).toBeNull();
      expect(adaptHomeSections({ hero: { badge: "" } })).toBeNull();
      expect(adaptAboutUsSections({})).toBeNull();
      expect(adaptBlogSections({ hero: { title: "" } })).toBeNull();
    });
  });
});
