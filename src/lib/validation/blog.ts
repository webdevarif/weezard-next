/**
 * @fileoverview Zod validation schemas and DTO types for Admin Blog Manager API routes and UI.
 */

import { z } from "zod";
import {
  blogContentBlockSchema,
  publishStatusSchema,
  slugSchema,
} from "./cms";

export const DEFAULT_BLOG_PAGE_SIZE = 20;
export const MAX_BLOG_PAGE_SIZE = 60;
export const DEFAULT_BLOG_AUTHOR_NAME = "Nahian Mussarat Isha";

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
 * Trims an optional text field inside JSON content and normalizes empty strings to `undefined`.
 */
function optionalNormalizedContentText(maxLength: number, fieldLabel: string) {
  return z
    .union([z.string(), z.null()])
    .optional()
    .transform((value, ctx) => {
      if (value === undefined || value === null) return undefined;
      const trimmed = value.trim();
      if (trimmed.length === 0) return undefined;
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
 * Trims an optional/nullable ID string (such as `coverImageId`) and normalizes empty strings to `null`.
 * Preserves `undefined` so omitted `PATCH` fields do not clear existing relations.
 */
export const normalizedOptionalIdSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
  });

/**
 * Normalizes optional/nullable `publishedAt` ISO datetime strings or `Date` instances.
 * Empty strings become `null`, invalid dates produce a Zod issue, and `undefined` is preserved.
 */
export const optionalNullablePublishedAtSchema = z
  .union([z.date(), z.string(), z.null()])
  .optional()
  .transform((value, ctx) => {
    if (value === undefined) return undefined;
    if (value === null) return null;

    if (value instanceof Date) {
      if (Number.isNaN(value.getTime())) {
        ctx.addIssue({
          code: "custom",
          message: "Published date must be a valid date",
        });
        return z.NEVER;
      }
      return value;
    }

    const trimmed = value.trim();
    if (trimmed.length === 0) {
      return null;
    }

    const parsedDate = new Date(trimmed);
    if (Number.isNaN(parsedDate.getTime())) {
      ctx.addIssue({
        code: "custom",
        message: "Published date must be a valid ISO datetime",
      });
      return z.NEVER;
    }

    return parsedDate;
  });

const normalizedSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(slugSchema);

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
 * Validated query params for `GET /api/admin/blog`.
 */
export const blogQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  status: publishStatusSchema.optional(),
  category: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  featured: optionalQueryBooleanSchema,
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_BLOG_PAGE_SIZE)
    .default(DEFAULT_BLOG_PAGE_SIZE),
});

export type BlogQuery = z.infer<typeof blogQuerySchema>;

const normalizedBlogContentSchema = z.object({
  authorName: z
    .string()
    .trim()
    .min(1, "Author name is required")
    .max(120, "Author name must be 120 characters or fewer")
    .default(DEFAULT_BLOG_AUTHOR_NAME),
  authorRole: optionalNormalizedContentText(120, "Author role"),
  dateDisplay: optionalNormalizedContentText(80, "Display date"),
  blocks: z
    .array(blogContentBlockSchema)
    .min(1, "At least one content block is required"),
});

const blogTagsSchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, "Tag cannot be empty")
      .max(50, "Tag must be 50 characters or fewer")
  )
  .max(20, "At most 20 tags are allowed")
  .transform((tags) => Array.from(new Set(tags)));

/**
 * Request body schema for `POST /api/admin/blog`.
 */
export const blogPostCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(220, "Title must be 220 characters or fewer"),
  slug: normalizedSlugSchema,
  excerpt: z
    .string()
    .trim()
    .min(1, "Excerpt is required")
    .max(600, "Excerpt must be 600 characters or fewer"),
  category: z
    .string()
    .trim()
    .min(1, "Category is required")
    .max(80, "Category must be 80 characters or fewer"),
  tags: blogTagsSchema.default([]),
  isFeatured: z.boolean().default(false),
  readTimeMinutes: z.number().int().min(1).max(120).default(3),
  status: publishStatusSchema.default("DRAFT"),
  coverImageId: normalizedOptionalIdSchema,
  seoTitle: optionalNullableNormalizedText(160, "SEO title"),
  seoDescription: optionalNullableNormalizedText(320, "SEO description"),
  publishedAt: optionalNullablePublishedAtSchema,
  content: normalizedBlogContentSchema,
});

export type BlogPostCreateInput = z.infer<typeof blogPostCreateSchema>;

/**
 * Request body schema for `PATCH /api/admin/blog/[id]`.
 * All fields are optional, strictly typed, and omit top-level defaults so partial updates never clobber stored values.
 */
export const blogPostUpdateSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(220, "Title must be 220 characters or fewer")
      .optional(),
    slug: normalizedSlugSchema.optional(),
    excerpt: z
      .string()
      .trim()
      .min(1, "Excerpt is required")
      .max(600, "Excerpt must be 600 characters or fewer")
      .optional(),
    category: z
      .string()
      .trim()
      .min(1, "Category is required")
      .max(80, "Category must be 80 characters or fewer")
      .optional(),
    tags: blogTagsSchema.optional(),
    isFeatured: z.boolean().optional(),
    readTimeMinutes: z.number().int().min(1).max(120).optional(),
    status: publishStatusSchema.optional(),
    coverImageId: normalizedOptionalIdSchema,
    seoTitle: optionalNullableNormalizedText(160, "SEO title"),
    seoDescription: optionalNullableNormalizedText(320, "SEO description"),
    publishedAt: optionalNullablePublishedAtSchema,
    content: normalizedBlogContentSchema.optional(),
  })
  .strict();

export type BlogPostUpdateInput = z.infer<typeof blogPostUpdateSchema>;

/**
 * Formats Zod issues into a concise human-readable error string.
 */
export function formatBlogZodError(error: z.ZodError): string {
  return error.issues
    .map((issue) =>
      issue.path.length > 0
        ? `${issue.path.join(".")}: ${issue.message}`
        : issue.message
    )
    .join("; ");
}

export type BlogPublishStatusDto = z.infer<typeof publishStatusSchema>;
export type BlogContentBlockDto = z.infer<typeof blogContentBlockSchema>;
export type BlogContentDto = z.infer<typeof normalizedBlogContentSchema>;

export interface BlogCoverImageDto {
  id: string;
  secureUrl: string;
  altText: string | null;
  filename: string;
  mimeType: string;
  width: number | null;
  height: number | null;
}

export interface BlogAuthorDto {
  id: string;
  name: string;
  email: string;
}

export interface BlogPostSummaryDto {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  isFeatured: boolean;
  readTimeMinutes: number;
  status: BlogPublishStatusDto;
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: string | null;
  coverImageId: string | null;
  coverImage?: BlogCoverImageDto | null;
  authorId: string | null;
  author?: BlogAuthorDto | null;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPostDetailDto extends BlogPostSummaryDto {
  content: BlogContentDto;
}
