import { z } from "zod";

/**
 * Shared Zod primitives for page and service template section schemas.
 */

function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isSafeAssetUrl(value: string): boolean {
  if (value.startsWith("/")) {
    return !value.startsWith("//") && !value.startsWith("/\\");
  }
  return isSafeHttpUrl(value);
}

function isSafeHrefOrAsset(value: string): boolean {
  if (value.startsWith("#")) {
    return true;
  }
  return isSafeAssetUrl(value);
}

/**
 * Allows only trimmed non-empty http:// or https:// URLs.
 */
export const safeHttpUrlSchema = z
  .string()
  .trim()
  .min(1, "URL is required")
  .refine(isSafeHttpUrl, "URL must be a valid http:// or https:// URL");

/**
 * Allows trimmed http(s):// URLs or root-relative paths (/... excluding // and /\).
 * Rejects #anchors, javascript:, vbscript:, data:, and protocol-relative // URLs.
 */
export const safeAssetUrlSchema = z
  .string()
  .trim()
  .min(1, "Asset URL is required")
  .refine(
    isSafeAssetUrl,
    "Must be an http(s):// URL or a root-relative path starting with /"
  );

/**
 * Allows trimmed http(s):// URLs, root-relative paths (/... excluding //), or #anchors.
 * Rejects javascript:, vbscript:, data:, and protocol-relative // URLs.
 */
export const safeHrefOrAssetSchema = z
  .string()
  .trim()
  .min(1, "Link or asset path is required")
  .refine(
    isSafeHrefOrAsset,
    "Must be an http(s):// URL, a relative path starting with /, or an anchor starting with #"
  );

export const ctaLinkSchema = z.object({
  label: z.string().trim().min(1),
  href: safeHrefOrAssetSchema,
});

export const imageRefSchema = z.object({
  src: safeAssetUrlSchema,
  alt: z.string().default(""),
});

export const faqItemSchema = z.object({
  id: z.string().optional(),
  question: z.string().trim().min(1),
  answer: z.string().trim().min(1),
  category: z.string().optional(),
});

export const statMetricSchema = z.object({
  label: z.string().trim().min(1),
  value: z.union([z.string(), z.number()]),
  suffix: z.string().optional(),
  description: z.string().optional(),
  icon: safeAssetUrlSchema.optional(),
});

export const featureCardSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  icon: safeAssetUrlSchema.optional(),
  image: safeAssetUrlSchema.optional(),
});

export const processStepSchema = z.object({
  step: z.union([z.string(), z.number()]).optional(),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  image: safeAssetUrlSchema.optional(),
  highlights: z.array(z.string()).optional(),
});

export const pricingTierSummarySchema = z.object({
  slug: z.string().optional(),
  name: z.string().trim().min(1),
  badge: z.string().nullable().optional(),
  description: z.string().optional(),
  priceDisplay: z.string().trim().min(1),
  billingLabel: z.string().optional(),
  features: z.array(z.string()),
  ctaLabel: z.string().optional(),
  ctaHref: safeHrefOrAssetSchema.optional(),
  isHighlighted: z.boolean().optional(),
});

export const promoBannerSchema = z.object({
  title: z.string().trim().min(1),
  subtitle: z.string().optional(),
  description: z.string().optional(),
  cta: ctaLinkSchema.optional(),
  image: safeAssetUrlSchema.optional(),
});

export const comparisonRowSchema = z.object({
  feature: z.string().trim().min(1),
  weezard: z.union([z.boolean(), z.string()]),
  others: z.union([z.boolean(), z.string()]).optional(),
  freelancer: z.union([z.boolean(), z.string()]).optional(),
  agency: z.union([z.boolean(), z.string()]).optional(),
});
