/**
 * @fileoverview Zod validation schemas, normalizers, and DTO types for public and admin Leads APIs.
 */

import { z } from "zod";
import { leadSourceSchema, leadStatusSchema } from "./cms";

export const DEFAULT_LEADS_PAGE_SIZE = 20;
export const MAX_LEADS_PAGE_SIZE = 60;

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
 * Public lead submission schema for `POST /api/leads`.
 * Uses `.strict()` and omits privileged/internal fields (`status`, `notes`, `notifiedAt`, `id`, `createdAt`, `updatedAt`).
 * Trims all string fields before enforcing length bounds.
 */
export const publicLeadSubmissionSchema = z
  .object({
    source: leadSourceSchema,
    name: z
      .string()
      .trim()
      .min(1, "Name is required")
      .max(120, "Name must be 120 characters or fewer"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Valid email is required")
      .max(160, "Email must be 160 characters or fewer"),
    phone: optionalNullableNormalizedText(40, "Phone"),
    company: optionalNullableNormalizedText(120, "Company"),
    serviceInterest: optionalNullableNormalizedText(120, "Service interest"),
    budgetRange: optionalNullableNormalizedText(80, "Budget range"),
    preferredContactTime: optionalNullableNormalizedText(
      80,
      "Preferred contact time"
    ),
    message: z
      .string()
      .trim()
      .min(1, "Message is required")
      .max(4000, "Message must be 4000 characters or fewer"),
    honeypot: z.string().optional(),
  })
  .strict();

export type PublicLeadSubmissionInput = z.infer<
  typeof publicLeadSubmissionSchema
>;

/**
 * Validated query params for `GET /api/admin/leads`.
 */
export const leadQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  status: leadStatusSchema.optional(),
  source: leadSourceSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_LEADS_PAGE_SIZE)
    .default(DEFAULT_LEADS_PAGE_SIZE),
});

export type LeadQuery = z.infer<typeof leadQuerySchema>;

/**
 * Request body schema for `PATCH /api/admin/leads/[id]`.
 * Strictly allows only `status` and `notes`, requiring at least one field.
 */
export const leadUpdateSchema = z
  .object({
    status: leadStatusSchema.optional(),
    notes: optionalNullableNormalizedText(4000, "Notes"),
  })
  .strict()
  .refine(
    (value) => value.status !== undefined || value.notes !== undefined,
    "At least one of status or notes must be provided"
  );

export type LeadUpdateInput = z.infer<typeof leadUpdateSchema>;

/**
 * Formats Zod issues into a concise human-readable error string.
 */
export function formatLeadZodError(error: z.ZodError): string {
  return error.issues
    .map((issue) =>
      issue.path.length > 0
        ? `${issue.path.join(".")}: ${issue.message}`
        : issue.message
    )
    .join("; ");
}

export type LeadSourceDto = z.infer<typeof leadSourceSchema>;
export type LeadStatusDto = z.infer<typeof leadStatusSchema>;

export interface LeadDto {
  id: string;
  source: LeadSourceDto;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  serviceInterest: string | null;
  budgetRange: string | null;
  preferredContactTime: string | null;
  message: string;
  status: LeadStatusDto;
  notes: string | null;
  notifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LeadCountsDto {
  all: number;
  NEW: number;
  CONTACTED: number;
  QUALIFIED: number;
  ARCHIVED: number;
}

export interface LeadRecordLike {
  id: string;
  source: LeadSourceDto;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  serviceInterest: string | null;
  budgetRange: string | null;
  preferredContactTime: string | null;
  message: string;
  status: LeadStatusDto;
  notes: string | null;
  notifiedAt: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

/**
 * Maps a Prisma `Lead` row into a serialized `LeadDto`.
 */
export function toLeadDto(row: LeadRecordLike): LeadDto {
  return {
    id: row.id,
    source: row.source,
    name: row.name,
    email: row.email,
    phone: row.phone ?? null,
    company: row.company ?? null,
    serviceInterest: row.serviceInterest ?? null,
    budgetRange: row.budgetRange ?? null,
    preferredContactTime: row.preferredContactTime ?? null,
    message: row.message,
    status: row.status,
    notes: row.notes ?? null,
    notifiedAt:
      row.notifiedAt == null
        ? null
        : row.notifiedAt instanceof Date
          ? row.notifiedAt.toISOString()
          : String(row.notifiedAt),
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
