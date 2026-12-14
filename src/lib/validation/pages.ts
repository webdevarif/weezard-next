/**
 * @fileoverview Zod validation schemas and DTO types for Admin Page Builder API routes and UI.
 */

import { z } from "zod";
import { publishStatusSchema, slugSchema } from "./cms";
import { PAGE_TEMPLATE_KEYS } from "./templates";
import { safeAssetUrlSchema } from "./templates/shared";

export const DEFAULT_PAGES_PAGE_SIZE = 20;
export const MAX_PAGES_PAGE_SIZE = 60;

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
 * Trims `ogImageUrl`, normalizes empty/whitespace strings to `null`,
 * and validates non-empty values against `safeAssetUrlSchema` (rejecting `#` anchors).
 */
export const normalizedOgImageUrlSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value, ctx) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    const trimmed = value.trim();
    if (trimmed.length === 0) return null;

    const parsed = safeAssetUrlSchema.safeParse(trimmed);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        ctx.addIssue({
          code: "custom",
          message: issue.message,
        });
      }
      return z.NEVER;
    }

    return parsed.data;
  });

const normalizedSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(slugSchema);

/**
 * Validated query params for `GET /api/admin/pages`.
 */
export const pageQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  status: publishStatusSchema.optional(),
  templateKey: z.enum(PAGE_TEMPLATE_KEYS).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_PAGES_PAGE_SIZE)
    .default(DEFAULT_PAGES_PAGE_SIZE),
});

export type PageQuery = z.infer<typeof pageQuerySchema>;

/**
 * Request body schema for `POST /api/admin/pages`.
 */
export const pageCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be 200 characters or fewer"),
  slug: normalizedSlugSchema,
  templateId: z.string().trim().min(1, "Template is required"),
  status: publishStatusSchema.default("DRAFT"),
  sections: z.record(z.string(), z.unknown()),
  seoTitle: optionalNullableNormalizedText(160, "SEO title"),
  seoDescription: optionalNullableNormalizedText(320, "SEO description"),
  ogImageUrl: normalizedOgImageUrlSchema,
});

export type PageCreateInput = z.infer<typeof pageCreateSchema>;

/**
 * Request body schema for `PATCH /api/admin/pages/[id]`.
 * All fields are optional, `status` has no default, and `templateId` is rejected.
 */
export const pageUpdateSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(200, "Title must be 200 characters or fewer")
      .optional(),
    slug: normalizedSlugSchema.optional(),
    status: publishStatusSchema.optional(),
    sections: z.record(z.string(), z.unknown()).optional(),
    seoTitle: optionalNullableNormalizedText(160, "SEO title"),
    seoDescription: optionalNullableNormalizedText(320, "SEO description"),
    ogImageUrl: normalizedOgImageUrlSchema,
  })
  .strict();

export type PageUpdateInput = z.infer<typeof pageUpdateSchema>;

/**
 * Formats Zod issues into a concise human-readable error string.
 */
export function formatPageZodError(error: z.ZodError): string {
  return error.issues
    .map((issue) =>
      issue.path.length > 0
        ? `${issue.path.join(".")}: ${issue.message}`
        : issue.message
    )
    .join("; ");
}

export type PublishStatusDto = z.infer<typeof publishStatusSchema>;

export interface PageTemplateRefDto {
  id: string;
  key: string;
  name: string;
}

export interface PageTemplateDto {
  id: string;
  key: string;
  name: string;
  description: string | null;
  fieldSchema: { sections: string[] } | Record<string, unknown>;
  defaultSections: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface PageSummaryDto {
  id: string;
  slug: string;
  title: string;
  status: PublishStatusDto;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImageUrl: string | null;
  publishedAt: string | null;
  templateId: string;
  template: PageTemplateRefDto;
  isSystemPage: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PageDetailDto extends PageSummaryDto {
  sections: Record<string, unknown>;
}
