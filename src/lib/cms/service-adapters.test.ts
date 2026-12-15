import { describe, expect, it } from "vitest";
import type { FaqDataProps } from "@/app/[locale]/components/sections/Faq/types";
import type { PricingSectionDataProps } from "@/app/[locale]/components/sections/Pricing/types";
import { SEED_SERVICES } from "@/lib/seed-data/services";
import type { PublicServiceResult } from "./public-readers";
import {
  adaptComparisonRows,
  adaptDigitalMarketingSections,
  adaptWebDesignSections,
  adaptWebDevelopmentSections,
  buildServiceMetadata,
  resolveHeroImageUrl,
} from "./service-adapters";

const defaultPricing: PricingSectionDataProps = {
  header: {
    caption: "Service Pricing",
    title: "Default Pricing Title",
    content: "Default pricing content",
  },
  list: [
    {
      title: "Starter",
      info: "Starter info",
      price: "$99",
      features: {
        checkColor: "#1AADFE",
        secondaryColor: "#FAFAFA",
        items: [{ text: "Item 1" }],
      },
      actionButton: { label: "Get Started", href: "/contact-us" },
    },
  ],
};

const defaultFaqs: FaqDataProps = {
  title: "Default FAQs",
  info: "Default FAQ info",
  categories: [
    {
      name: "General",
      slug: "general",
      items: [{ title: "Default question?", content: "Default answer." }],
    },
  ],
};

describe("service-adapters (Spec 0006 AC-6, AC-7)", () => {
  describe("resolveHeroImageUrl", () => {
    it("applies precedence heroImageUrl > heroSectionImage > fallbackImage and ignores blank strings", () => {
      expect(
        resolveHeroImageUrl(
          "  https://cdn.example.com/db-hero.png  ",
          "/seed-assets/section-hero.png",
          "/seed-assets/fallback.png"
        )
      ).toBe("https://cdn.example.com/db-hero.png");

      expect(
        resolveHeroImageUrl(
          "   ",
          "  /seed-assets/section-hero.png  ",
          "/seed-assets/fallback.png"
        )
      ).toBe("/seed-assets/section-hero.png");

      expect(
        resolveHeroImageUrl(null, null, "/seed-assets/fallback.png")
      ).toBe("/seed-assets/fallback.png");

      expect(resolveHeroImageUrl(null, undefined, undefined)).toBeUndefined();
    });
  });

  describe("buildServiceMetadata", () => {
    it("uses seoTitle, seoDescription, and heroImageUrl when present and falls back to title/shortDescription", () => {
      const serviceWithSeo: PublicServiceResult = {
        slug: "technical-seo",
        title: "Technical SEO",
        shortDescription: "Short summary",
        templateKey: "digital-marketing",
        seoTitle: "Custom SEO Title",
        seoDescription: "Custom SEO Description",
        heroImageUrl: "https://res.cloudinary.com/demo/seo-og.png",
        sections: {},
      };

      const meta = buildServiceMetadata(serviceWithSeo, "en");
      expect(meta.title).toBe("Custom SEO Title");
      expect(meta.description).toBe("Custom SEO Description");
      expect(meta.openGraph?.images).toEqual([
        expect.objectContaining({
          url: "https://res.cloudinary.com/demo/seo-og.png",
        }),
      ]);

      const serviceFallback: PublicServiceResult = {
        ...serviceWithSeo,
        seoTitle: null,
        seoDescription: null,
        heroImageUrl: null,
      };
      const fallbackMeta = buildServiceMetadata(serviceFallback, "pt");
      expect(fallbackMeta.title).toBe("Technical SEO");
      expect(fallbackMeta.description).toBe("Short summary");
    });
  });

  describe("adaptComparisonRows", () => {
    it("falls back to defaults when rows are missing/empty and maps boolean & string cell statuses", () => {
      const fallback = [
        {
          feature: "Default Feature",
          weezard: { type: "check" as const, text: "Included" },
          freelancers: { type: "cross" as const, text: "No" },
          otherAgencies: { type: "warning" as const, text: "Varies" },
        },
      ];

      expect(adaptComparisonRows(undefined, fallback)).toBe(fallback);
      expect(adaptComparisonRows([], fallback)).toBe(fallback);

      const adapted = adaptComparisonRows(
        [
          {
            feature: "Turnaround",
            weezard: true,
            freelancer: "Varies wildly",
            agency: "Not included",
          },
          {
            feature: "Custom Code",
            weezard: "100% Bespoke",
            others: false,
          },
        ],
        fallback
      );

      expect(adapted[0]).toEqual({
        feature: "Turnaround",
        weezard: { type: "check", text: "Included" },
        freelancers: { type: "warning", text: "Varies wildly" },
        otherAgencies: { type: "cross", text: "Not included" },
      });
      expect(adapted[1]).toEqual({
        feature: "Custom Code",
        weezard: { type: "check", text: "100% Bespoke" },
        freelancers: { type: "cross", text: undefined },
        otherAgencies: { type: "cross", text: undefined },
      });
    });
  });

  describe("adaptWebDesignSections", () => {
    it("returns null on invalid sections and adapts valid web-design payload with heroImageUrl precedence", () => {
      expect(
        adaptWebDesignSections(undefined, null, defaultPricing, defaultFaqs)
      ).toBeNull();
      expect(
        adaptWebDesignSections(
          { hero: { title: "" } },
          null,
          defaultPricing,
          defaultFaqs
        )
      ).toBeNull();

      const seedWebDesign = SEED_SERVICES.find(
        (s) => s.slug === "web-design"
      )!.sections;
      const adapted = adaptWebDesignSections(
        {
          ...seedWebDesign,
          blogs: {
            title: "Design Insights",
            items: [
              {
                slug: "design-systems-2026",
                title: "Design Systems in 2026",
                image: {
                  src: "https://res.cloudinary.com/demo/blog.webp",
                  alt: "Blog",
                },
              },
            ],
          },
        },
        "https://res.cloudinary.com/demo/override-hero.png",
        defaultPricing,
        defaultFaqs
      );

      expect(adapted).not.toBeNull();
      expect(adapted?.hero.heroImage).toBe(
        "https://res.cloudinary.com/demo/override-hero.png"
      );
      expect(adapted?.blogs.title).toBe("Design Insights");
      expect(adapted?.blogs.items[0].slug).toBe("design-systems-2026");

      // Without heroImageUrl, falls back to sections.hero.heroImage.src
      const sectionHero = adaptWebDesignSections(
        seedWebDesign,
        null,
        defaultPricing,
        defaultFaqs
      );
      expect(sectionHero?.hero.heroImage).toBe(
        (seedWebDesign.hero as { heroImage: { src: string } }).heroImage.src
      );
    });
  });

  describe("adaptWebDevelopmentSections", () => {
    it("returns null on invalid sections and adapts valid web-development payload with heroImageUrl precedence", () => {
      expect(adaptWebDevelopmentSections(undefined, null)).toBeNull();
      expect(
        adaptWebDevelopmentSections({ hero: { title: "" } }, null)
      ).toBeNull();

      const seedWebDev = SEED_SERVICES.find(
        (s) => s.slug === "web-development"
      )!.sections;

      const adapted = adaptWebDevelopmentSections(
        {
          ...seedWebDev,
          hero: {
            ...(seedWebDev.hero as Record<string, unknown>),
            badge: "Top Rated (4.9/5)",
            title: "Build Fast Scalable Apps",
          },
        },
        "https://res.cloudinary.com/demo/dev-hero.png"
      );

      expect(adapted).not.toBeNull();
      expect(adapted?.hero.centerImage).toBe(
        "https://res.cloudinary.com/demo/dev-hero.png"
      );
      expect(adapted?.hero.rating).toEqual({
        score: "4.9/5",
        text: "Top Rated",
        stars: 5,
      });
      expect(adapted?.hero.title).toEqual({
        primary: "Build Fast",
        accent: "Scalable",
        highlight: "Apps",
      });

      const withoutOverride = adaptWebDevelopmentSections(seedWebDev, null);
      expect(withoutOverride?.hero.centerImage).toBe(
        (seedWebDev.hero as { images: Array<{ src: string }> }).images[0].src
      );
    });
  });

  describe("adaptDigitalMarketingSections", () => {
    it("returns null on invalid sections and maps blogs, ctaBanner, ctaForm, caseStudies.tabs, and conclusion", () => {
      expect(adaptDigitalMarketingSections(undefined, null)).toBeNull();
      expect(
        adaptDigitalMarketingSections({ hero: { title: "" } }, null)
      ).toBeNull();

      const seedDm = SEED_SERVICES.find(
        (s) => s.slug === "digital-marketing"
      )!.sections;

      const adapted = adaptDigitalMarketingSections(
        {
          ...seedDm,
          blogs: {
            title: "Growth Resources",
            items: [
              {
                slug: "seo-checklist-2026",
                title: "SEO Checklist 2026",
                excerpt: "Step-by-step technical checklist.",
                image: {
                  src: "https://res.cloudinary.com/demo/dm-blog.webp",
                  alt: "SEO",
                },
              },
            ],
          },
          ctaBanner: {
            title: "Scale Revenue Faster",
            description: "Book a full-funnel growth sprint.",
            cta: { label: "Start Audit", href: "/contact-us" },
          },
          ctaForm: {
            title: "Request Your Free Marketing Audit",
            subtitle: "Actionable insights in 48 hours.",
          },
          caseStudies: {
            title: "Campaign Impact",
            tabs: [
              {
                tab: "Paid Search & PPC",
                items: [
                  {
                    title: "3.8x ROAS for SaaS",
                    summary: "Cut CAC by 42% in 90 days.",
                    image: {
                      src: "https://res.cloudinary.com/demo/cs-ppc.webp",
                      alt: "PPC case study",
                    },
                    metrics: ["3.8x ROAS"],
                  },
                ],
              },
            ],
          },
          conclusion: {
            title: "Ready to Compound Growth?",
            description: "Partner with our performance team.",
            cta: { label: "Talk to Strategist", href: "/contact-us" },
          },
        },
        "https://res.cloudinary.com/demo/dm-hero.png"
      );

      expect(adapted).not.toBeNull();
      expect(adapted?.hero.heroImage?.src).toBe(
        "https://res.cloudinary.com/demo/dm-hero.png"
      );
      expect(adapted?.blogs.title).toBe("Growth Resources");
      expect(adapted?.blogs.items[0]).toMatchObject({
        title: "SEO Checklist 2026",
        excerpt: "Step-by-step technical checklist.",
        href: "/blog/seo-checklist-2026",
      });
      expect(adapted?.ctaBanner).toMatchObject({
        title: "Scale Revenue Faster",
        description: "Book a full-funnel growth sprint.",
        primaryCta: { label: "Start Audit", href: "/contact-us" },
      });
      expect(adapted?.ctaForm).toMatchObject({
        title: "Request Your Free Marketing Audit",
        subtitle: "Actionable insights in 48 hours.",
      });
      expect(adapted?.caseStudies.tabs[0]).toMatchObject({
        id: "paid-search-ppc",
        label: "Paid Search & PPC",
        title: "3.8x ROAS for SaaS",
        summary: "Cut CAC by 42% in 90 days.",
        image: "https://res.cloudinary.com/demo/cs-ppc.webp",
      });
      expect(adapted?.conclusion).toEqual({
        title: "Ready to Compound Growth?",
        text: "Partner with our performance team.",
        cta: { label: "Talk to Strategist", href: "/contact-us" },
      });
    });
  });
});
