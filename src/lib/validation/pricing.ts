/**
 * @fileoverview Zod validation schemas and DTO types for Admin Pricing Plans Manager API routes and UI.
 */

import { z } from "zod";
import {
  publishStatusSchema,
  safeHrefOrAssetSchema,
  slugSchema,
} from "./cms";

/**
 * Trims an optional/nullable text field and normalizes empty strings to `null`.
 * Preserves `undefined` so omitted `PATCH` fields do not overwrite existing values.
 */
function optionalNullableNormalizedText(maxLength: number, fieldLabel: string) {
  return z
    .union([z.string(), z.null()])
    .optional()
    .transform((value, ctx) => {
      if (value === undefined) return undefined;
      if (value === null) return null;
      const trimmed = value.trim();
      if (trimmed.length === 0) return null;
      if (trimmed.length > maxLength) {
        ctx.addIssue({
          code: "custom",
          message: `${fieldLabel} must be ${maxLength} characters or fewer`,
        });
        return z.NEVER;
      }
      return trimmed;
    });
}

const normalizedSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(slugSchema);

const normalizedCurrencySchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/, "Currency must be a 3-letter uppercase ISO code");

const pricingFeaturesSchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, "Feature cannot be empty")
      .max(200, "Feature must be 200 characters or fewer")
  )
  .min(1, "At least one feature is required")
  .max(30, "At most 30 features are allowed");

const optionalQueryBooleanSchema = z
  .union([z.boolean(), z.string()])
  .optional()
  .transform((value, ctx) => {
    if (value === undefined) return undefined;
    if (typeof value === "boolean") return value;
    const normalized = value.trim().toLowerCase();
    if (normalized.length === 0) return undefined;
    if (normalized === "true") return true;
    if (normalized === "false") return false;
    ctx.addIssue({
      code: "custom",
      message: 'Highlighted filter must be "true" or "false"',
    });
    return z.NEVER;
  });

/**
 * Validated query params for `GET /api/admin/pricing`.
 */
export const pricingQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  status: publishStatusSchema.optional(),
  highlighted: optionalQueryBooleanSchema,
});

export type PricingQuery = z.infer<typeof pricingQuerySchema>;

/**
 * Request body schema for `POST /api/admin/pricing`.
 */
export const pricingPlanCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be 100 characters or fewer"),
  slug: normalizedSlugSchema,
  badge: optionalNullableNormalizedText(60, "Badge"),
  description: z
    .string()
    .trim()
    .min(1, "Description is required")
    .max(400, "Description must be 400 characters or fewer"),
  monthlyCents: z
    .number()
    .int("Monthly price must be an integer in minor units")
    .min(0, "Monthly price must be 0 or greater"),
  yearlyCents: z
    .number()
    .int("Yearly price must be an integer in minor units")
    .min(0, "Yearly price must be 0 or greater")
    .nullable()
    .optional(),
  isStartingPrice: z.boolean().default(false),
  priceDisplay: optionalNullableNormalizedText(40, "Price display"),
  currency: normalizedCurrencySchema.default("USD"),
  billingLabel: z
    .string()
    .trim()
    .min(1, "Billing label is required")
    .max(60, "Billing label must be 60 characters or fewer"),
  features: pricingFeaturesSchema,
  ctaLabel: z
    .string()
    .trim()
    .min(1, "CTA label is required")
    .max(80, "CTA label must be 80 characters or fewer"),
  ctaHref: safeHrefOrAssetSchema.max(
    200,
    "CTA link must be 200 characters or fewer"
  ),
  isHighlighted: z.boolean().default(false),
  sortOrder: z
    .number()
    .int("Sort order must be an integer")
    .min(0, "Sort order must be 0 or greater")
    .optional(),
  status: publishStatusSchema.default("PUBLISHED"),
});

export type PricingPlanCreateInput = z.infer<typeof pricingPlanCreateSchema>;

/**
 * Request body schema for `PATCH /api/admin/pricing/[id]`.
 * All fields are optional, strictly typed, and omit top-level defaults so partial updates never clobber stored values.
 */
export const pricingPlanUpdateSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name is required")
      .max(100, "Name must be 100 characters or fewer")
      .optional(),
    slug: normalizedSlugSchema.optional(),
    badge: optionalNullableNormalizedText(60, "Badge"),
    description: z
      .string()
      .trim()
      .min(1, "Description is required")
      .max(400, "Description must be 400 characters or fewer")
      .optional(),
    monthlyCents: z
      .number()
      .int("Monthly price must be an integer in minor units")
      .min(0, "Monthly price must be 0 or greater")
      .optional(),
    yearlyCents: z
      .number()
      .int("Yearly price must be an integer in minor units")
      .min(0, "Yearly price must be 0 or greater")
      .nullable()
      .optional(),
    isStartingPrice: z.boolean().optional(),
    priceDisplay: optionalNullableNormalizedText(40, "Price display"),
    currency: normalizedCurrencySchema.optional(),
    billingLabel: z
      .string()
      .trim()
      .min(1, "Billing label is required")
      .max(60, "Billing label must be 60 characters or fewer")
      .optional(),
    features: pricingFeaturesSchema.optional(),
    ctaLabel: z
      .string()
      .trim()
      .min(1, "CTA label is required")
      .max(80, "CTA label must be 80 characters or fewer")
      .optional(),
    ctaHref: safeHrefOrAssetSchema
      .max(200, "CTA link must be 200 characters or fewer")
      .optional(),
    isHighlighted: z.boolean().optional(),
    sortOrder: z
      .number()
      .int("Sort order must be an integer")
      .min(0, "Sort order must be 0 or greater")
      .optional(),
    status: publishStatusSchema.optional(),
  })
  .strict();

export type PricingPlanUpdateInput = z.infer<typeof pricingPlanUpdateSchema>;

/**
 * Request body schema for `PATCH /api/admin/pricing/reorder`.
 */
export const pricingReorderSchema = z
  .object({
    orderedIds: z
      .array(z.string().trim().min(1, "Plan ID cannot be empty"))
      .min(1, "At least one plan ID is required"),
  })
  .strict()
  .refine(
    (val) => new Set(val.orderedIds).size === val.orderedIds.length,
    "Duplicate plan IDs are not allowed"
  );

export type PricingReorderInput = z.infer<typeof pricingReorderSchema>;

/**
 * Formats Zod issues into a concise human-readable error string.
 */
export function formatPricingZodError(error: z.ZodError): string {
  return error.issues
    .map((issue) =>
      issue.path.length > 0
        ? `${issue.path.join(".")}: ${issue.message}`
        : issue.message
    )
    .join("; ");
}

export type PublishStatusDto = z.infer<typeof publishStatusSchema>;

export interface PricingPlanDto {
  id: string;
  slug: string;
  name: string;
  badge: string | null;
  description: string;
  monthlyCents: number;
  yearlyCents: number | null;
  isStartingPrice: boolean;
  priceDisplay: string | null;
  currency: string;
  billingLabel: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
  isHighlighted: boolean;
  sortOrder: number;
  status: PublishStatusDto;
  createdAt: string;
  updatedAt: string;
}

export interface PricingPlanRecordLike {
  id: string;
  slug: string;
  name: string;
  badge: string | null;
  description: string;
  monthlyCents: number;
  yearlyCents: number | null;
  isStartingPrice: boolean;
  priceDisplay: string | null;
  currency: string;
  billingLabel: string;
  features: unknown;
  ctaLabel: string;
  ctaHref: string;
  isHighlighted: boolean;
  sortOrder: number;
  status: PublishStatusDto;
  createdAt: Date | string;
  updatedAt: Date | string;
}

/**
 * Normalizes a Prisma `Json` features array into clean trimmed non-empty strings.
 */
export function normalizePricingFeatures(features: unknown): string[] {
  if (!Array.isArray(features)) return [];
  return features
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

/**
 * Maps a Prisma `PricingPlan` row into a serialized `PricingPlanDto`.
 */
export function toPricingPlanDto(row: PricingPlanRecordLike): PricingPlanDto {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    badge: row.badge ?? null,
    description: row.description,
    monthlyCents: row.monthlyCents,
    yearlyCents: row.yearlyCents ?? null,
    isStartingPrice: row.isStartingPrice,
    priceDisplay: row.priceDisplay ?? null,
    currency: row.currency,
    billingLabel: row.billingLabel,
    features: normalizePricingFeatures(row.features),
    ctaLabel: row.ctaLabel,
    ctaHref: row.ctaHref,
    isHighlighted: row.isHighlighted,
    sortOrder: row.sortOrder,
    status: row.status,
    createdAt:
      row.createdAt instanceof Date
        ? row.createdAt.toISOString()
        : String(row.createdAt),
    updatedAt:
      row.updatedAt instanceof Date
        ? row.updatedAt.toISOString()
        : String(row.updatedAt),
  };
}
