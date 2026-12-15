/**
 * @fileoverview Zod validation schemas, normalizers, and DTO types for Admin Portfolio Manager API routes and UI.
 */

import { z } from "zod";
import {
  publishStatusSchema,
  safeAssetUrlSchema,
  safeHttpUrlSchema,
  slugSchema,
} from "./cms";

export const DEFAULT_PORTFOLIO_PAGE_SIZE = 20;
export const MAX_PORTFOLIO_PAGE_SIZE = 60;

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
 * Trims an optional text field inside JSON content and normalizes empty/null strings to `undefined`.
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
 * Trims an optional/nullable ID string (such as `thumbnailId`) and normalizes empty strings to `null`.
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
 * Validates an optional/nullable external http(s) URL, normalizing empty strings to `null`.
 * Preserves `undefined` so omitted `PATCH` fields do not overwrite existing values.
 */
export const optionalNullableSafeHttpUrlSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value, ctx) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    const trimmed = value.trim();
    if (trimmed.length === 0) return null;
    const parsed = safeHttpUrlSchema.safeParse(trimmed);
    if (!parsed.success) {
      ctx.addIssue({
        code: "custom",
        message:
          parsed.error.issues[0]?.message ??
          "Project URL must be a valid http:// or https:// URL",
      });
      return z.NEVER;
    }
    return parsed.data;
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
 * Validated query params for `GET /api/admin/portfolio`.
 */
export const portfolioQuerySchema = z.object({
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
    .max(100)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  featured: optionalQueryBooleanSchema,
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_PORTFOLIO_PAGE_SIZE)
    .default(DEFAULT_PORTFOLIO_PAGE_SIZE),
});

export type PortfolioQuery = z.infer<typeof portfolioQuerySchema>;

/**
 * Input schema for a single `PortfolioMedia` gallery attachment.
 */
export const portfolioGalleryItemInputSchema = z.object({
  mediaAssetId: z.string().trim().min(1, "Media asset ID is required"),
  altText: optionalNullableNormalizedText(200, "Alt text"),
  caption: optionalNullableNormalizedText(300, "Caption"),
});

export type PortfolioGalleryItemInput = z.infer<
  typeof portfolioGalleryItemInputSchema
>;

/**
 * Input schema for structured `caseStudy` fields.
 * Explicitly accepts and strips any client-supplied `gallery` field so the API
 * always derives `caseStudy.gallery` from relational `PortfolioMedia` rows.
 */
export const portfolioCaseStudyInputSchema = z
  .object({
    role: optionalNormalizedContentText(160, "Role"),
    timeline: optionalNormalizedContentText(160, "Timeline"),
    overview: optionalNormalizedContentText(4000, "Overview"),
    deliverables: z
      .array(
        z
          .string()
          .trim()
          .min(1, "Deliverable cannot be empty")
          .max(200, "Deliverable must be 200 characters or fewer")
      )
      .max(30, "At most 30 deliverables are allowed")
      .default([]),
    metrics: z
      .array(
        z.object({
          label: z
            .string()
            .trim()
            .min(1, "Metric label is required")
            .max(80, "Metric label must be 80 characters or fewer"),
          value: z
            .string()
            .trim()
            .min(1, "Metric value is required")
            .max(120, "Metric value must be 120 characters or fewer"),
        })
      )
      .max(20, "At most 20 metrics are allowed")
      .default([]),
    gallery: z.unknown().optional(),
  })
  .transform(({ gallery: _strippedGallery, ...rest }) => rest);

export type PortfolioCaseStudyInput = z.infer<
  typeof portfolioCaseStudyInputSchema
>;

const portfolioTagsSchema = z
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
 * Request body schema for `POST /api/admin/portfolio`.
 */
export const portfolioItemCreateSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(200, "Title must be 200 characters or fewer"),
    slug: normalizedSlugSchema,
    clientName: z
      .string()
      .trim()
      .min(1, "Client name is required")
      .max(160, "Client name must be 160 characters or fewer"),
    category: z
      .string()
      .trim()
      .min(1, "Category is required")
      .max(100, "Category must be 100 characters or fewer"),
    summary: z
      .string()
      .trim()
      .min(1, "Summary is required")
      .max(1000, "Summary must be 1000 characters or fewer"),
    challenge: z.string().trim().min(1, "Challenge is required"),
    solution: z.string().trim().min(1, "Solution is required"),
    projectUrl: optionalNullableSafeHttpUrlSchema,
    tags: portfolioTagsSchema.default([]),
    isFeatured: z.boolean().default(false),
    sortOrder: z
      .number()
      .int("Sort order must be an integer")
      .min(0, "Sort order must be 0 or greater")
      .optional(),
    status: publishStatusSchema.default("DRAFT"),
    thumbnailId: normalizedOptionalIdSchema,
    caseStudy: portfolioCaseStudyInputSchema.nullable().optional(),
    gallery: z
      .array(portfolioGalleryItemInputSchema)
      .max(30, "At most 30 gallery items are allowed")
      .optional(),
  })
  .strict();

export type PortfolioItemCreateInput = z.infer<
  typeof portfolioItemCreateSchema
>;

/**
 * Request body schema for `PATCH /api/admin/portfolio/[id]`.
 * All fields are optional, strictly typed, and omit top-level defaults so partial updates never clobber stored values.
 */
export const portfolioItemUpdateSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(200, "Title must be 200 characters or fewer")
      .optional(),
    slug: normalizedSlugSchema.optional(),
    clientName: z
      .string()
      .trim()
      .min(1, "Client name is required")
      .max(160, "Client name must be 160 characters or fewer")
      .optional(),
    category: z
      .string()
      .trim()
      .min(1, "Category is required")
      .max(100, "Category must be 100 characters or fewer")
      .optional(),
    summary: z
      .string()
      .trim()
      .min(1, "Summary is required")
      .max(1000, "Summary must be 1000 characters or fewer")
      .optional(),
    challenge: z.string().trim().min(1, "Challenge is required").optional(),
    solution: z.string().trim().min(1, "Solution is required").optional(),
    projectUrl: optionalNullableSafeHttpUrlSchema,
    tags: portfolioTagsSchema.optional(),
    isFeatured: z.boolean().optional(),
    sortOrder: z
      .number()
      .int("Sort order must be an integer")
      .min(0, "Sort order must be 0 or greater")
      .optional(),
    status: publishStatusSchema.optional(),
    thumbnailId: normalizedOptionalIdSchema,
    caseStudy: portfolioCaseStudyInputSchema.nullable().optional(),
    gallery: z
      .array(portfolioGalleryItemInputSchema)
      .max(30, "At most 30 gallery items are allowed")
      .optional(),
  })
  .strict();

export type PortfolioItemUpdateInput = z.infer<
  typeof portfolioItemUpdateSchema
>;

/**
 * Request body schema for `PATCH /api/admin/portfolio/reorder`.
 */
export const portfolioReorderSchema = z
  .object({
    orderedIds: z
      .array(z.string().trim().min(1, "Portfolio item ID cannot be empty"))
      .min(1, "At least one portfolio item ID is required"),
  })
  .strict()
  .refine(
    (val) => new Set(val.orderedIds).size === val.orderedIds.length,
    "Duplicate portfolio item IDs are not allowed"
  );

export type PortfolioReorderInput = z.infer<typeof portfolioReorderSchema>;

/**
 * Formats Zod issues into a concise human-readable error string.
 */
export function formatPortfolioZodError(error: z.ZodError): string {
  return error.issues
    .map((issue) =>
      issue.path.length > 0
        ? `${issue.path.join(".")}: ${issue.message}`
        : issue.message
    )
    .join("; ");
}

export type PortfolioPublishStatusDto = z.infer<typeof publishStatusSchema>;

export interface PortfolioThumbnailDto {
  id: string;
  secureUrl: string;
  altText: string | null;
  filename: string;
  mimeType: string;
  width: number | null;
  height: number | null;
}

export interface PortfolioMediaDto {
  id: string;
  sortOrder: number;
  altText: string | null;
  caption: string | null;
  mediaAssetId: string;
  mediaAsset: PortfolioThumbnailDto;
}

export interface PortfolioCaseStudyMetricDto {
  label: string;
  value: string;
}

export interface PortfolioCaseStudyGalleryItemDto {
  src: string;
  alt: string;
  caption?: string;
}

export interface PortfolioCaseStudyDto {
  role?: string;
  timeline?: string;
  overview?: string;
  deliverables: string[];
  metrics: PortfolioCaseStudyMetricDto[];
  gallery: PortfolioCaseStudyGalleryItemDto[];
}

export interface PortfolioItemSummaryDto {
  id: string;
  slug: string;
  title: string;
  clientName: string;
  category: string;
  summary: string;
  challenge: string;
  solution: string;
  projectUrl: string | null;
  tags: string[];
  isFeatured: boolean;
  sortOrder: number;
  status: PortfolioPublishStatusDto;
  thumbnailId: string | null;
  thumbnail?: PortfolioThumbnailDto | null;
  galleryCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioItemDetailDto extends PortfolioItemSummaryDto {
  caseStudy: PortfolioCaseStudyDto | null;
  gallery: PortfolioMediaDto[];
}

export interface PortfolioItemSummaryRecordLike {
  id: string;
  slug: string;
  title: string;
  clientName: string;
  category: string;
  summary: string;
  challenge: string;
  solution: string;
  projectUrl: string | null;
  tags: string[];
  isFeatured: boolean;
  sortOrder: number;
  status: PortfolioPublishStatusDto;
  thumbnailId: string | null;
  thumbnail?: PortfolioThumbnailDto | null;
  _count?: { gallery: number };
  gallery?: Array<unknown>;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface PortfolioMediaRecordLike {
  id: string;
  sortOrder: number;
  altText: string | null;
  caption: string | null;
  mediaAssetId: string;
  mediaAsset: PortfolioThumbnailDto;
}

export interface PortfolioItemDetailRecordLike
  extends PortfolioItemSummaryRecordLike {
  caseStudy: unknown;
  gallery: PortfolioMediaRecordLike[];
}

/**
 * Builds `caseStudy.gallery` entries from resolved `PortfolioMedia` or input + `MediaAsset.secureUrl`.
 */
export function buildDerivedCaseStudyGallery(
  items: Array<{
    secureUrl: string;
    altText?: string | null;
    caption?: string | null;
  }>
): PortfolioCaseStudyGalleryItemDto[] {
  const result: PortfolioCaseStudyGalleryItemDto[] = [];
  for (const item of items) {
    const parsedSrc = safeAssetUrlSchema.safeParse(item.secureUrl);
    if (!parsedSrc.success) {
      continue;
    }
    const trimmedAlt = item.altText?.trim() ?? "";
    const trimmedCaption = item.caption?.trim() ?? "";
    result.push({
      src: parsedSrc.data,
      alt: trimmedAlt,
      ...(trimmedCaption.length > 0 ? { caption: trimmedCaption } : {}),
    });
  }
  return result;
}

/**
 * Normalizes a stored or existing `caseStudy` JSON value and attaches the derived `gallery` array.
 * Returns `null` when both `raw` is nullish/invalid and `derivedGallery` is empty.
 */
export function normalizeStoredCaseStudy(
  raw: unknown,
  derivedGallery: PortfolioCaseStudyGalleryItemDto[]
): PortfolioCaseStudyDto | null {
  if (raw == null || typeof raw !== "object" || Array.isArray(raw)) {
    if (derivedGallery.length === 0) {
      return null;
    }
    return {
      deliverables: [],
      metrics: [],
      gallery: derivedGallery,
    };
  }

  const record = raw as Record<string, unknown>;
  const role =
    typeof record.role === "string" && record.role.trim().length > 0
      ? record.role.trim()
      : undefined;
  const timeline =
    typeof record.timeline === "string" && record.timeline.trim().length > 0
      ? record.timeline.trim()
      : undefined;
  const overview =
    typeof record.overview === "string" && record.overview.trim().length > 0
      ? record.overview.trim()
      : undefined;

  const deliverables = Array.isArray(record.deliverables)
    ? record.deliverables
        .filter((d): d is string => typeof d === "string")
        .map((d) => d.trim())
        .filter((d) => d.length > 0)
    : [];

  const metrics = Array.isArray(record.metrics)
    ? record.metrics
        .filter(
          (m): m is { label: string; value: string } =>
            typeof m === "object" &&
            m !== null &&
            typeof (m as { label?: unknown }).label === "string" &&
            typeof (m as { value?: unknown }).value === "string"
        )
        .map((m) => ({
          label: m.label.trim(),
          value: m.value.trim(),
        }))
        .filter((m) => m.label.length > 0 && m.value.length > 0)
    : [];

  return {
    ...(role !== undefined ? { role } : {}),
    ...(timeline !== undefined ? { timeline } : {}),
    ...(overview !== undefined ? { overview } : {}),
    deliverables,
    metrics,
    gallery: derivedGallery,
  };
}

/**
 * Maps a Prisma `PortfolioItem` summary row into a serialized `PortfolioItemSummaryDto`.
 */
export function toPortfolioItemSummaryDto(
  row: PortfolioItemSummaryRecordLike
): PortfolioItemSummaryDto {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    clientName: row.clientName,
    category: row.category,
    summary: row.summary,
    challenge: row.challenge,
    solution: row.solution,
    projectUrl: row.projectUrl ?? null,
    tags: Array.isArray(row.tags) ? row.tags : [],
    isFeatured: row.isFeatured,
    sortOrder: row.sortOrder,
    status: row.status,
    thumbnailId: row.thumbnailId ?? null,
    thumbnail: row.thumbnail ?? null,
    galleryCount: row._count?.gallery ?? row.gallery?.length ?? 0,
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

/**
 * Maps a Prisma `PortfolioItem` detail row (with `thumbnail` and ordered `gallery`) into a `PortfolioItemDetailDto`.
 */
export function toPortfolioItemDetailDto(
  row: PortfolioItemDetailRecordLike
): PortfolioItemDetailDto {
  const sortedGallery = [...(row.gallery ?? [])].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );

  const gallery: PortfolioMediaDto[] = sortedGallery.map((m) => ({
    id: m.id,
    sortOrder: m.sortOrder,
    altText: m.altText ?? null,
    caption: m.caption ?? null,
    mediaAssetId: m.mediaAssetId,
    mediaAsset: m.mediaAsset,
  }));

  const derivedGallery = buildDerivedCaseStudyGallery(
    sortedGallery.map((m) => ({
      secureUrl: m.mediaAsset.secureUrl,
      altText: m.altText,
      caption: m.caption,
    }))
  );

  return {
    ...toPortfolioItemSummaryDto({
      ...row,
      _count: { gallery: gallery.length },
    }),
    caseStudy: normalizeStoredCaseStudy(row.caseStudy, derivedGallery),
    gallery,
  };
}
