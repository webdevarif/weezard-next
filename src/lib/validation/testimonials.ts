/**
 * @fileoverview Zod validation schemas, normalizers, and DTO types for Admin Testimonials API routes and UI.
 */

import { z } from "zod";
import {
  TESTIMONIAL_CATEGORIES,
  safeAssetUrlSchema,
  testimonialSourceSchema,
  testimonialStatusSchema,
} from "./cms";

export const DEFAULT_TESTIMONIALS_PAGE_SIZE = 20;
export const MAX_TESTIMONIALS_PAGE_SIZE = 60;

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

/**
 * Validates an optional/nullable avatar URL with `safeAssetUrlSchema`, normalizing empty strings to `null`.
 * Preserves `undefined` so omitted `PATCH` fields do not overwrite existing values.
 */
export const optionalNullableSafeAssetUrlSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value, ctx) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    const trimmed = value.trim();
    if (trimmed.length === 0) return null;
    const parsed = safeAssetUrlSchema.safeParse(trimmed);
    if (!parsed.success) {
      ctx.addIssue({
        code: "custom",
        message:
          parsed.error.issues[0]?.message ??
          "Avatar URL must be an http(s):// URL or a root-relative path starting with /",
      });
      return z.NEVER;
    }
    return parsed.data;
  });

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
      message: 'Featured filter must be "true" or "false"',
    });
    return z.NEVER;
  });

/**
 * Validated query params for `GET /api/admin/testimonials`.
 */
export const testimonialQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  status: testimonialStatusSchema.optional(),
  source: testimonialSourceSchema.optional(),
  category: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  featured: optionalQueryBooleanSchema,
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_TESTIMONIALS_PAGE_SIZE)
    .default(DEFAULT_TESTIMONIALS_PAGE_SIZE),
});

export type TestimonialQuery = z.infer<typeof testimonialQuerySchema>;

const testimonialRatingSchema = z
  .number()
  .finite("Rating must be a finite number")
  .min(1, "Rating must be between 1 and 5")
  .max(5, "Rating must be between 1 and 5");

/**
 * Request body schema for `POST /api/admin/testimonials`.
 * Explicitly excludes `source`, `externalId`, and `syncedAt` to prevent provenance forgery.
 */
export const testimonialCreateSchema = z
  .object({
    authorName: z
      .string()
      .trim()
      .min(1, "Author name is required")
      .max(120, "Author name must be 120 characters or fewer"),
    authorRole: optionalNullableNormalizedText(120, "Author role"),
    companyName: optionalNullableNormalizedText(120, "Company name"),
    category: z.enum(TESTIMONIAL_CATEGORIES),
    authorAvatarUrl: optionalNullableSafeAssetUrlSchema,
    rating: testimonialRatingSchema.default(5),
    quote: z
      .string()
      .trim()
      .min(1, "Quote is required")
      .max(2000, "Quote must be 2000 characters or fewer"),
    status: testimonialStatusSchema.default("APPROVED"),
    isFeatured: z.boolean().default(false),
    sortOrder: z
      .number()
      .int("Sort order must be an integer")
      .min(0, "Sort order must be 0 or greater")
      .optional(),
  })
  .strict();

export type TestimonialCreateInput = z.infer<typeof testimonialCreateSchema>;

/**
 * Request body schema for `PATCH /api/admin/testimonials/[id]`.
 * Strictly omits top-level defaults and excludes `source`, `externalId`, and `syncedAt`.
 */
export const testimonialUpdateSchema = z
  .object({
    authorName: z
      .string()
      .trim()
      .min(1, "Author name is required")
      .max(120, "Author name must be 120 characters or fewer")
      .optional(),
    authorRole: optionalNullableNormalizedText(120, "Author role"),
    companyName: optionalNullableNormalizedText(120, "Company name"),
    category: z.enum(TESTIMONIAL_CATEGORIES).optional(),
    authorAvatarUrl: optionalNullableSafeAssetUrlSchema,
    rating: testimonialRatingSchema.optional(),
    quote: z
      .string()
      .trim()
      .min(1, "Quote is required")
      .max(2000, "Quote must be 2000 characters or fewer")
      .optional(),
    status: testimonialStatusSchema.optional(),
    isFeatured: z.boolean().optional(),
    sortOrder: z
      .number()
      .int("Sort order must be an integer")
      .min(0, "Sort order must be 0 or greater")
      .optional(),
  })
  .strict();

export type TestimonialUpdateInput = z.infer<typeof testimonialUpdateSchema>;

/**
 * Request body schema for `PATCH /api/admin/testimonials/reorder`.
 */
export const testimonialReorderSchema = z
  .object({
    orderedIds: z
      .array(z.string().trim().min(1, "Testimonial ID cannot be empty"))
      .min(1, "At least one testimonial ID is required"),
  })
  .strict()
  .refine(
    (val) => new Set(val.orderedIds).size === val.orderedIds.length,
    "Duplicate testimonial IDs are not allowed"
  );

export type TestimonialReorderInput = z.infer<typeof testimonialReorderSchema>;

/**
 * Request body schema for `POST /api/admin/testimonials/sync-google`.
 */
export const googleSyncRequestSchema = z
  .object({
    defaultCategory: z
      .enum(TESTIMONIAL_CATEGORIES)
      .default("Website Design"),
    autoApprove: z.boolean().default(false),
  })
  .strict();

export type GoogleSyncRequestInput = z.infer<typeof googleSyncRequestSchema>;

/**
 * Formats Zod issues into a concise human-readable error string.
 */
export function formatTestimonialZodError(error: z.ZodError): string {
  return error.issues
    .map((issue) =>
      issue.path.length > 0
        ? `${issue.path.join(".")}: ${issue.message}`
        : issue.message
    )
    .join("; ");
}

export type TestimonialSourceDto = z.infer<typeof testimonialSourceSchema>;
export type TestimonialStatusDto = z.infer<typeof testimonialStatusSchema>;
export type TestimonialCategoryDto = (typeof TESTIMONIAL_CATEGORIES)[number];

export interface TestimonialDto {
  id: string;
  source: TestimonialSourceDto;
  externalId: string | null;
  category: string;
  authorName: string;
  authorRole: string | null;
  companyName: string | null;
  authorAvatarUrl: string | null;
  rating: number;
  quote: string;
  status: TestimonialStatusDto;
  isFeatured: boolean;
  sortOrder: number;
  syncedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TestimonialRecordLike {
  id: string;
  source: TestimonialSourceDto;
  externalId: string | null;
  category: string;
  authorName: string;
  authorRole: string | null;
  companyName: string | null;
  authorAvatarUrl: string | null;
  rating: number;
  quote: string;
  status: TestimonialStatusDto;
  isFeatured: boolean;
  sortOrder: number;
  syncedAt: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

/**
 * Maps a Prisma `Testimonial` row into a serialized `TestimonialDto`.
 */
export function toTestimonialDto(row: TestimonialRecordLike): TestimonialDto {
  return {
    id: row.id,
    source: row.source,
    externalId: row.externalId ?? null,
    category: row.category,
    authorName: row.authorName,
    authorRole: row.authorRole ?? null,
    companyName: row.companyName ?? null,
    authorAvatarUrl: row.authorAvatarUrl ?? null,
    rating: row.rating,
    quote: row.quote,
    status: row.status,
    isFeatured: row.isFeatured,
    sortOrder: row.sortOrder,
    syncedAt:
      row.syncedAt == null
        ? null
        : row.syncedAt instanceof Date
          ? row.syncedAt.toISOString()
          : String(row.syncedAt),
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
