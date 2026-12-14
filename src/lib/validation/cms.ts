/**
 * @fileoverview Shared Zod validation schemas for all core Weezard CMS entities.
 * Used by both Admin forms and Server Actions / Route Handlers at runtime.
 */

import { z } from "zod";
import {
  safeAssetUrlSchema,
  safeHrefOrAssetSchema,
  safeHttpUrlSchema,
} from "./templates/shared";

export { safeAssetUrlSchema, safeHrefOrAssetSchema, safeHttpUrlSchema };

export const publishStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
export const testimonialSourceSchema = z.enum(["MANUAL", "GOOGLE"]);
export const testimonialStatusSchema = z.enum(["PENDING", "APPROVED", "HIDDEN"]);
export const TESTIMONIAL_CATEGORIES = [
  "Website Design",
  "Web Development",
  "Digital Marketing",
] as const;
export const leadSourceSchema = z.enum([
  "CONTACT_FORM",
  "CONSULTATION_MODAL",
  "BLOG_SIDEBAR",
]);
export const leadStatusSchema = z.enum([
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "ARCHIVED",
]);

export const slugSchema = z
  .string()
  .min(1, "Slug is required")
  .max(120)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must be lowercase alphanumeric with hyphens"
  );

export const pageInputSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1).max(200),
  status: publishStatusSchema.default("DRAFT"),
  templateId: z.string().trim().min(1),
  sections: z.record(z.string(), z.unknown()),
  seoTitle: z.string().max(160).nullable().optional(),
  seoDescription: z.string().max(320).nullable().optional(),
  ogImageUrl: safeHrefOrAssetSchema.nullable().optional(),
});

export const serviceInputSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1).max(200),
  shortDescription: z.string().trim().min(1).max(500),
  status: publishStatusSchema.default("DRAFT"),
  sortOrder: z.number().int().min(0).default(0),
  templateId: z.string().trim().min(1),
  heroImageId: z.string().nullable().optional(),
  sections: z.record(z.string(), z.unknown()),
  seoTitle: z.string().max(160).nullable().optional(),
  seoDescription: z.string().max(320).nullable().optional(),
});

export const blogContentBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("paragraph"),
    text: z.string().trim().min(1),
  }),
  z.object({
    type: z.literal("heading"),
    level: z.union([z.literal(2), z.literal(3)]),
    text: z.string().trim().min(1),
  }),
  z.object({
    type: z.literal("list"),
    ordered: z.boolean().default(false),
    items: z.array(z.string().trim().min(1)).min(1),
  }),
  z.object({
    type: z.literal("image"),
    src: safeAssetUrlSchema,
    alt: z.string().default(""),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("quote"),
    text: z.string().trim().min(1),
    author: z.string().optional(),
  }),
]);

export const blogContentSchema = z.object({
  authorName: z.string().trim().min(1).default("Nahian Mussarat Isha"),
  authorRole: z.string().optional(),
  dateDisplay: z.string().optional(),
  blocks: z.array(blogContentBlockSchema).min(1),
});

export const blogPostInputSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1).max(220),
  excerpt: z.string().trim().min(1).max(600),
  content: blogContentSchema,
  category: z.string().trim().min(1).max(80),
  tags: z.array(z.string().trim().min(1).max(50)).default([]),
  isFeatured: z.boolean().default(false),
  readTimeMinutes: z.number().int().min(1).max(120).default(3),
  status: publishStatusSchema.default("DRAFT"),
  seoTitle: z.string().max(160).nullable().optional(),
  seoDescription: z.string().max(320).nullable().optional(),
  coverImageId: z.string().nullable().optional(),
});

export const pricingPlanInputSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(1).max(100),
  badge: z.string().max(60).nullable().optional(),
  description: z.string().trim().min(1).max(400),
  monthlyCents: z.number().int().min(0),
  yearlyCents: z.number().int().min(0).nullable().optional(),
  isStartingPrice: z.boolean().default(false),
  priceDisplay: z.string().max(40).nullable().optional(),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Z]{3}$/, "Currency must be a 3-letter uppercase ISO code")
    .default("USD"),
  billingLabel: z.string().trim().max(60).default(""),
  features: z
    .array(z.string().trim().min(1))
    .min(1, "At least one feature is required")
    .max(30, "At most 30 features are allowed"),
  ctaLabel: z.string().trim().min(1).max(80),
  ctaHref: safeHrefOrAssetSchema.max(200),
  isHighlighted: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
  status: publishStatusSchema.default("PUBLISHED"),
});

export const portfolioCaseStudySchema = z.object({
  role: z.string().trim().min(1).optional(),
  timeline: z.string().optional(),
  overview: z.string().optional(),
  deliverables: z.array(z.string()).default([]),
  metrics: z
    .array(
      z.object({
        label: z.string().trim().min(1),
        value: z.string().trim().min(1),
      })
    )
    .default([]),
  gallery: z
    .array(
      z.object({
        src: safeAssetUrlSchema,
        alt: z.string().default(""),
        caption: z.string().optional(),
      })
    )
    .default([]),
});

export const portfolioItemInputSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1).max(200),
  clientName: z.string().trim().min(1).max(160),
  category: z.string().trim().min(1).max(100),
  summary: z.string().trim().min(1).max(1000),
  challenge: z.string().trim().min(1),
  solution: z.string().trim().min(1),
  projectUrl: safeHttpUrlSchema.nullable().optional(),
  caseStudy: portfolioCaseStudySchema.nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(50)).default([]),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
  status: publishStatusSchema.default("DRAFT"),
  thumbnailId: z.string().nullable().optional(),
});

export const testimonialInputSchema = z.object({
  source: testimonialSourceSchema.default("MANUAL"),
  externalId: z.string().nullable().optional(),
  category: z.enum(TESTIMONIAL_CATEGORIES),
  authorName: z.string().trim().min(1).max(120),
  authorRole: z.string().max(120).nullable().optional(),
  companyName: z.string().max(120).nullable().optional(),
  authorAvatarUrl: safeAssetUrlSchema.nullable().optional(),
  rating: z.number().min(1).max(5).default(5),
  quote: z.string().trim().min(1).max(2000),
  status: testimonialStatusSchema.default("APPROVED"),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

export const leadCreateSchema = z.object({
  source: leadSourceSchema,
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required").max(160),
  phone: z.string().max(40).nullable().optional(),
  company: z.string().max(120).nullable().optional(),
  serviceInterest: z.string().max(120).nullable().optional(),
  budgetRange: z.string().max(80).nullable().optional(),
  preferredContactTime: z.string().max(80).nullable().optional(),
  message: z.string().trim().min(1, "Message is required").max(4000),
});
