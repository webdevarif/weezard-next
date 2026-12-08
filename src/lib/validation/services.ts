/**
 * @fileoverview Zod validation schemas and DTO types for Admin Service Builder API routes and UI.
 */

import { z } from "zod";
import { publishStatusSchema, slugSchema } from "./cms";
import { SERVICE_TEMPLATE_KEYS } from "./templates";

export const DEFAULT_SERVICES_PAGE_SIZE = 20;
export const MAX_SERVICES_PAGE_SIZE = 60;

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
 * Trims an optional/nullable ID string (such as `heroImageId`) and normalizes empty strings to `null`.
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

const normalizedSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(slugSchema);

/**
 * Validated query params for `GET /api/admin/services`.
 */
export const serviceQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  status: publishStatusSchema.optional(),
  templateKey: z.enum(SERVICE_TEMPLATE_KEYS).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_SERVICES_PAGE_SIZE)
    .default(DEFAULT_SERVICES_PAGE_SIZE),
});

export type ServiceQuery = z.infer<typeof serviceQuerySchema>;

/**
 * Request body schema for `POST /api/admin/services`.
 */
export const serviceCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be 200 characters or fewer"),
  slug: normalizedSlugSchema,
  shortDescription: z
    .string()
    .trim()
    .min(1, "Short description is required")
    .max(500, "Short description must be 500 characters or fewer"),
  templateId: z.string().trim().min(1, "Template is required"),
  status: publishStatusSchema.default("DRAFT"),
  sortOrder: z.number().int().min(0).default(0),
  heroImageId: normalizedOptionalIdSchema,
  sections: z.record(z.string(), z.unknown()),
  seoTitle: optionalNullableNormalizedText(160, "SEO title"),
  seoDescription: optionalNullableNormalizedText(320, "SEO description"),
});

export type ServiceCreateInput = z.infer<typeof serviceCreateSchema>;

/**
 * Request body schema for `PATCH /api/admin/services/[id]`.
 * All fields are optional, `status` and `sortOrder` have no defaults, and `templateId` is rejected.
 */
export const serviceUpdateSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(200, "Title must be 200 characters or fewer")
      .optional(),
    slug: normalizedSlugSchema.optional(),
    shortDescription: z
      .string()
      .trim()
      .min(1, "Short description is required")
      .max(500, "Short description must be 500 characters or fewer")
      .optional(),
    status: publishStatusSchema.optional(),
    sortOrder: z.number().int().min(0).optional(),
    heroImageId: normalizedOptionalIdSchema,
    sections: z.record(z.string(), z.unknown()).optional(),
    seoTitle: optionalNullableNormalizedText(160, "SEO title"),
    seoDescription: optionalNullableNormalizedText(320, "SEO description"),
  })
  .strict();

export type ServiceUpdateInput = z.infer<typeof serviceUpdateSchema>;

/**
 * Formats Zod issues into a concise human-readable error string.
 */
export function formatServiceZodError(error: z.ZodError): string {
  return error.issues
    .map((issue) =>
      issue.path.length > 0
        ? `${issue.path.join(".")}: ${issue.message}`
        : issue.message
    )
    .join("; ");
}

export type PublishStatusDto = z.infer<typeof publishStatusSchema>;

export interface ServiceTemplateRefDto {
  id: string;
  key: string;
  name: string;
}

export interface ServiceTemplateDto {
  id: string;
  key: string;
  name: string;
  description: string | null;
  fieldSchema: { sections: string[] } | Record<string, unknown>;
  defaultSections: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceHeroImageDto {
  id: string;
  secureUrl: string;
  altText: string | null;
  filename: string;
  mimeType: string;
  width: number | null;
  height: number | null;
}

export interface ServiceSummaryDto {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  status: PublishStatusDto;
  sortOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  templateId: string;
  template: ServiceTemplateRefDto;
  heroImageId: string | null;
  heroImage?: ServiceHeroImageDto | null;
  isSystemService: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceDetailDto extends ServiceSummaryDto {
  sections: Record<string, unknown>;
}
