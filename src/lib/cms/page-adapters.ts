/**
 * @fileoverview Typed CMS page adapters for converting validated `Page.sections` JSON
 * into props expected by the 8 marketing page templates and shared UI sections.
 */

import type { Metadata } from "next";
import { z } from "zod";
import {
  aboutUsSectionsSchema,
  blogSectionsSchema,
  contactUsSectionsSchema,
  homeSectionsSchema,
  portfolioSectionsSchema,
  pricingSectionsSchema,
  reviewsSectionsSchema,
  servicesOverviewSectionsSchema,
} from "@/lib/validation/templates/page-templates";
import {
  comparisonRowSchema,
  ctaLinkSchema,
  faqItemSchema,
  featureCardSchema,
  imageRefSchema,
  pricingTierSummarySchema,
  processStepSchema,
  promoBannerSchema,
  statMetricSchema,
} from "@/lib/validation/templates/shared";
import { generatePageMetadata } from "@/lib/metadata/base";
import type { PublicPageResult } from "./public-readers";
import type { SeedPricingPlan } from "@/lib/seed-data";
import { deriveAnnualBillingLabel, formatPricingCents } from "./pricing-format";
import type {
  FaqCategoryProps,
  FaqDataProps,
} from "@/app/[locale]/components/sections/Faq/types";
import type {
  PricingCardDataProps,
  PricingSectionDataProps,
} from "@/app/[locale]/components/sections/Pricing/types";

export type TemplateFooterVariant = "default" | "secondary" | "mobile-secondary";

export type HomeSections = z.infer<typeof homeSectionsSchema>;
export type AboutUsSections = z.infer<typeof aboutUsSectionsSchema>;
export type ContactUsSections = z.infer<typeof contactUsSectionsSchema>;
export type PricingSections = z.infer<typeof pricingSectionsSchema>;
export type BlogSections = z.infer<typeof blogSectionsSchema>;
export type PortfolioSections = z.infer<typeof portfolioSectionsSchema>;
export type ReviewsSections = z.infer<typeof reviewsSectionsSchema>;
export type ServicesOverviewSections = z.infer<
  typeof servicesOverviewSectionsSchema
>;

export type CtaLinkInput = z.infer<typeof ctaLinkSchema>;
export type ImageRefInput = z.infer<typeof imageRefSchema>;
export type FaqItemInput = z.infer<typeof faqItemSchema>;
export type StatMetricInput = z.infer<typeof statMetricSchema>;
export type FeatureCardInput = z.infer<typeof featureCardSchema>;
export type ProcessStepInput = z.infer<typeof processStepSchema>;
export type PricingTierSummaryInput = z.infer<typeof pricingTierSummarySchema>;
export type PromoBannerInput = z.infer<typeof promoBannerSchema>;
export type ComparisonRowInput = z.infer<typeof comparisonRowSchema>;

export interface ParsedStatCounterValue {
  targetValue: number;
  prefix: string;
  suffix: string;
  decimals: number;
  display: string;
}

export interface PromoBannerAdaptedProps {
  title?: string;
  description?: string;
  variant?: "default" | "center" | "double";
  showBorder?: boolean;
  glowVariant?: "purple" | "yellow";
  showIcon?: boolean;
  primaryButton?: {
    label: string;
    href?: string;
  };
  secondaryButton?: {
    label: string;
    href?: string;
  };
}

/**
 * Returns the BaseLayout footerVariant for a given PageTemplate key.
 */
export function getTemplateFooterVariant(
  templateKey: string
): TemplateFooterVariant {
  switch (templateKey) {
    case "home":
      return "default";
    case "reviews":
    case "services":
      return "mobile-secondary";
    case "about-us":
    case "contact-us":
    case "pricing":
    case "blog":
    case "portfolio":
    default:
      return "secondary";
  }
}

/**
 * Extracts a numeric target, optional prefix, suffix, and decimal precision
 * from CMS stat strings like `"250+"`, `"98%"`, `"3.2x"`, `"2 Weeks"`, `"4.9/5"`.
 */
export function parseStatCounterValue(
  value: string | number,
  explicitSuffix?: string
): ParsedStatCounterValue {
  if (typeof value === "number") {
    const safeNumber = Number.isFinite(value) ? value : 0;
    const rawStr = String(safeNumber);
    const decimalPart = rawStr.includes(".") ? rawStr.split(".")[1] : "";
    const suffix = explicitSuffix ?? "";
    return {
      targetValue: safeNumber,
      prefix: "",
      suffix,
      decimals: decimalPart.length,
      display: `${rawStr}${suffix}`,
    };
  }

  const trimmed = value.trim();
  const match = trimmed.match(/^([^0-9.-]*)(-?\d+(?:,\d{3})*(?:\.\d+)?)(.*)$/);
  if (!match) {
    const suffix = explicitSuffix ?? "";
    return {
      targetValue: 0,
      prefix: "",
      suffix,
      decimals: 0,
      display: suffix ? `${trimmed}${suffix}` : trimmed,
    };
  }

  const [, rawPrefix, rawNumber, rawSuffix] = match;
  const normalizedNumber = rawNumber.replace(/,/g, "");
  const parsed = Number.parseFloat(normalizedNumber);
  const targetValue = Number.isFinite(parsed) ? parsed : 0;
  const decimalPart = normalizedNumber.includes(".")
    ? normalizedNumber.split(".")[1]
    : "";
  const suffix = explicitSuffix !== undefined ? explicitSuffix : rawSuffix;

  return {
    targetValue,
    prefix: rawPrefix,
    suffix,
    decimals: decimalPart.length,
    display: explicitSuffix !== undefined ? `${rawPrefix}${rawNumber}${explicitSuffix}` : trimmed,
  };
}

function slugifyCategory(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "general";
}

/**
 * Adapts validated CMS `faqs` section data into `FaqDataProps` by grouping
 * flat `items` by `item.category ?? "General"`.
 */
export function adaptFaqData(
  faqs:
    | {
        title?: string;
        subtitle?: string;
        categories?: string[];
        items?: FaqItemInput[];
      }
    | undefined,
  defaults: FaqDataProps
): FaqDataProps {
  if (!faqs || !faqs.items || faqs.items.length === 0) {
    return defaults;
  }

  const grouped = new Map<string, { title: string; content: string }[]>();
  for (const item of faqs.items) {
    const categoryName = item.category?.trim() || defaults.categories[0]?.name || "General";
    const existing = grouped.get(categoryName);
    const mappedItem = { title: item.question, content: item.answer };
    if (existing) {
      existing.push(mappedItem);
    } else {
      grouped.set(categoryName, [mappedItem]);
    }
  }

  const orderedNames: string[] = [];
  if (faqs.categories && faqs.categories.length > 0) {
    for (const cat of faqs.categories) {
      const trimmed = cat.trim();
      if (trimmed && grouped.has(trimmed) && !orderedNames.includes(trimmed)) {
        orderedNames.push(trimmed);
      }
    }
  }
  for (const key of grouped.keys()) {
    if (!orderedNames.includes(key)) {
      orderedNames.push(key);
    }
  }

  const categories: FaqCategoryProps[] = orderedNames.map((name) => ({
    name,
    slug: slugifyCategory(name),
    items: grouped.get(name) ?? [],
  }));

  return {
    ...defaults,
    title: faqs.title || defaults.title,
    info: faqs.subtitle ?? defaults.info,
    categories: categories.length > 0 ? categories : defaults.categories,
  };
}

/**
 * Adapts validated CMS `pricingTierSummarySchema[]` into `PricingSectionDataProps`.
 */
export function adaptPricingTiers(
  tiers: PricingTierSummaryInput[] | undefined,
  defaults: PricingSectionDataProps,
  headerOverride?: {
    caption?: string;
    title?: string;
    content?: string;
  }
): PricingSectionDataProps {
  const header = headerOverride
    ? {
        caption: headerOverride.caption ?? defaults.header?.caption,
        title: headerOverride.title || defaults.header?.title || "",
        content: headerOverride.content || defaults.header?.content || "",
      }
    : defaults.header;

  if (!tiers || tiers.length === 0) {
    return {
      ...defaults,
      header,
    };
  }

  const mappedList: PricingCardDataProps[] = tiers.map((tier, index) => {
    const variantKey = (tier.slug || tier.name).trim().toLowerCase();
    const isFeatured =
      tier.isHighlighted !== undefined
        ? tier.isHighlighted
        : variantKey === "growth";
    const isScale = variantKey === "scale" || index % 3 === 2;

    return {
      slug: tier.slug,
      isFeatured,
      badge: tier.badge ?? null,
      title: tier.name,
      info: tier.description ?? "",
      price: tier.priceDisplay,
      billingLabel: tier.billingLabel,
      features: {
        checkColor: isFeatured ? "#EAD53F" : isScale ? "#A93CFF" : "#2196F3",
        secondaryColor: isFeatured ? "#092856" : "#FAFAFA",
        items: tier.features.map((text) => ({ text })),
      },
      actionButton: {
        label:
          tier.ctaLabel ||
          (isFeatured
            ? "Get Growth Package"
            : isScale
              ? "Claim This Package"
              : "Talk to us"),
        href: tier.ctaHref || "/contact-us",
      },
    };
  });

  return {
    ...defaults,
    header,
    list: mappedList,
  };
}

/**
 * Adapts live `PricingPlan` records into `PricingSectionDataProps` with canonical
 * precedence when `pricingPlans` is defined (including `[]` for 0 cards), falling back
 * to `adaptPricingTiers(fallbackTiers, ...)` only when `pricingPlans === undefined`.
 */
export function adaptPricingPlans(
  pricingPlans: SeedPricingPlan[] | undefined,
  defaults: PricingSectionDataProps,
  headerOverride?: {
    caption?: string;
    title?: string;
    content?: string;
  },
  fallbackTiers?: PricingTierSummaryInput[]
): PricingSectionDataProps {
  if (pricingPlans === undefined) {
    return adaptPricingTiers(fallbackTiers, defaults, headerOverride);
  }

  const header = headerOverride
    ? {
        caption: headerOverride.caption ?? defaults.header?.caption,
        title: headerOverride.title || defaults.header?.title || "",
        content: headerOverride.content || defaults.header?.content || "",
      }
    : defaults.header;

  const mappedList: PricingCardDataProps[] = pricingPlans.map((plan, index) => {
    const variantKey = (plan.slug || plan.name).trim().toLowerCase();
    const isFeatured = plan.isHighlighted;
    const isScale = variantKey === "scale" || index % 3 === 2;
    const trimmedPriceDisplay = plan.priceDisplay?.trim() ?? "";
    const monthlyPrice =
      trimmedPriceDisplay.length > 0
        ? trimmedPriceDisplay
        : formatPricingCents(
            plan.monthlyCents,
            plan.currency,
            plan.isStartingPrice
          );
    const hasYearly =
      plan.yearlyCents !== null && plan.yearlyCents !== undefined;

    return {
      slug: plan.slug,
      isFeatured,
      badge: plan.badge?.trim() ? plan.badge.trim() : null,
      title: plan.name,
      info: plan.description ?? "",
      price: monthlyPrice,
      billingLabel: plan.billingLabel,
      isStartingPrice: plan.isStartingPrice,
      yearlyPrice: hasYearly
        ? formatPricingCents(
            plan.yearlyCents!,
            plan.currency,
            plan.isStartingPrice
          )
        : null,
      yearlyBillingLabel: hasYearly
        ? deriveAnnualBillingLabel(plan.billingLabel)
        : null,
      features: {
        checkColor: isFeatured ? "#EAD53F" : isScale ? "#A93CFF" : "#2196F3",
        secondaryColor: isFeatured ? "#092856" : "#FAFAFA",
        items: plan.features.map((text) => ({ text })),
      },
      actionButton: {
        label:
          plan.ctaLabel ||
          (isFeatured
            ? "Get Growth Package"
            : isScale
              ? "Claim This Package"
              : "Talk to us"),
        href: plan.ctaHref || "/contact-us",
      },
    };
  });

  return {
    ...defaults,
    header,
    list: mappedList,
  };
}

/**
 * Adapts validated CMS `promoBannerSchema` into `PromoBanner` component props.
 */
export function adaptPromoBanner(
  promo: PromoBannerInput | undefined,
  defaults: PromoBannerAdaptedProps
): PromoBannerAdaptedProps {
  if (!promo) {
    return defaults;
  }

  return {
    ...defaults,
    title: promo.title || defaults.title,
    description: promo.description ?? promo.subtitle ?? defaults.description,
    primaryButton: promo.cta
      ? { label: promo.cta.label, href: promo.cta.href }
      : defaults.primaryButton,
  };
}

/**
 * Builds Next.js Metadata from a `PublicPageResult` with localized/static fallbacks.
 */
export function buildPageMetadata(
  page: PublicPageResult | null,
  fallback: {
    title: string;
    description: string;
    path: string;
    locale: string;
    ogImage?: string;
    keywords?: string[];
  }
): Metadata {
  if (!page) {
    return generatePageMetadata(
      {
        title: fallback.title,
        description: fallback.description,
        path: fallback.path,
        image: fallback.ogImage,
        keywords: fallback.keywords,
      },
      fallback.locale
    );
  }

  return generatePageMetadata(
    {
      title: page.seoTitle || page.title || fallback.title,
      description: page.seoDescription || fallback.description,
      path: fallback.path,
      image: page.ogImageUrl || fallback.ogImage,
      keywords: fallback.keywords,
    },
    fallback.locale
  );
}

/**
 * Safely parses `sections` against a per-template schema and returns `null` when invalid or absent.
 */
function parseTemplateSections<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  sections?: Record<string, unknown>
): z.infer<TSchema> | null {
  if (!sections) return null;
  const parsed = schema.safeParse(sections);
  return parsed.success ? (parsed.data as z.infer<TSchema>) : null;
}

export function adaptHomeSections(sections?: Record<string, unknown>) {
  return parseTemplateSections(homeSectionsSchema, sections);
}

export function adaptAboutUsSections(sections?: Record<string, unknown>) {
  return parseTemplateSections(aboutUsSectionsSchema, sections);
}

export function adaptContactUsSections(sections?: Record<string, unknown>) {
  return parseTemplateSections(contactUsSectionsSchema, sections);
}

export function adaptPricingSections(sections?: Record<string, unknown>) {
  return parseTemplateSections(pricingSectionsSchema, sections);
}

export function adaptBlogSections(sections?: Record<string, unknown>) {
  return parseTemplateSections(blogSectionsSchema, sections);
}

export function adaptPortfolioSections(sections?: Record<string, unknown>) {
  return parseTemplateSections(portfolioSectionsSchema, sections);
}

export function adaptReviewsSections(sections?: Record<string, unknown>) {
  return parseTemplateSections(reviewsSectionsSchema, sections);
}

export function adaptServicesOverviewSections(sections?: Record<string, unknown>) {
  return parseTemplateSections(servicesOverviewSectionsSchema, sections);
}
