import { z } from "zod";

/**
 * Shared Zod primitives for page and service template section schemas.
 */

export const ctaLinkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
});

export const imageRefSchema = z.object({
  src: z.string().min(1),
  alt: z.string().default(""),
});

export const faqItemSchema = z.object({
  id: z.string().optional(),
  question: z.string().min(1),
  answer: z.string().min(1),
  category: z.string().optional(),
});

export const statMetricSchema = z.object({
  label: z.string().min(1),
  value: z.union([z.string(), z.number()]),
  suffix: z.string().optional(),
  description: z.string().optional(),
  icon: z.string().optional(),
});

export const featureCardSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  icon: z.string().optional(),
  image: z.string().optional(),
});

export const processStepSchema = z.object({
  step: z.union([z.string(), z.number()]).optional(),
  title: z.string().min(1),
  description: z.string().min(1),
  image: z.string().optional(),
  highlights: z.array(z.string()).optional(),
});

export const pricingTierSummarySchema = z.object({
  slug: z.string().optional(),
  name: z.string().min(1),
  badge: z.string().nullable().optional(),
  description: z.string().optional(),
  priceDisplay: z.string().min(1),
  billingLabel: z.string().optional(),
  features: z.array(z.string()),
  ctaLabel: z.string().optional(),
  ctaHref: z.string().optional(),
  isHighlighted: z.boolean().optional(),
});

export const promoBannerSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().optional(),
  description: z.string().optional(),
  cta: ctaLinkSchema.optional(),
  image: z.string().optional(),
});

export const comparisonRowSchema = z.object({
  feature: z.string().min(1),
  weezard: z.union([z.boolean(), z.string()]),
  others: z.union([z.boolean(), z.string()]).optional(),
  freelancer: z.union([z.boolean(), z.string()]).optional(),
  agency: z.union([z.boolean(), z.string()]).optional(),
});
