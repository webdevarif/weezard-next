/**
 * @fileoverview Shared Zod v4 validation schemas for the Admin Media Library API and UI.
 */

import { z } from "zod";

export const MEDIA_FOLDERS = [
  "general",
  "blog",
  "portfolio",
  "services",
  "pages",
  "testimonials",
  "seed",
] as const;

export type DefaultMediaFolder = (typeof MEDIA_FOLDERS)[number];
export type MediaFolder = string;

export const DEFAULT_MEDIA_FOLDER: DefaultMediaFolder = "general";
export const DEFAULT_MEDIA_PAGE_SIZE = 24;
export const MAX_MEDIA_PAGE_SIZE = 60;
export const MAX_MEDIA_ALT_TEXT_LENGTH = 500;
export const MAX_MEDIA_FOLDER_LENGTH = 48;
export const MEDIA_FOLDER_PATTERN = /^[a-z0-9][a-z0-9_-]{0,47}$/;

/**
 * Normalizes a user entered folder name into a lowercase slug candidate.
 */
export function normalizeMediaFolderInput(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}

/**
 * Merges preset `MEDIA_FOLDERS` with custom folders persisted in `MediaAsset`.
 */
export function mergeMediaFolders(
  existing: Array<string | null | undefined>
): string[] {
  const presets = new Set<string>(MEDIA_FOLDERS);
  const custom = new Set<string>();

  for (const item of existing) {
    if (typeof item !== "string") continue;
    const normalized = item.trim().toLowerCase();
    // Ignore nested seeded subpaths and unsafe values in top-level filter pills
    if (
      normalized &&
      !normalized.includes("/") &&
      MEDIA_FOLDER_PATTERN.test(normalized) &&
      !presets.has(normalized)
    ) {
      custom.add(normalized);
    }
  }

  return [...MEDIA_FOLDERS, ...Array.from(custom).sort()];
}

export const mediaFolderSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Folder name is required")
  .max(
    MAX_MEDIA_FOLDER_LENGTH,
    `Folder name must be ${MAX_MEDIA_FOLDER_LENGTH} characters or fewer`
  )
  .regex(
    MEDIA_FOLDER_PATTERN,
    "Folder name must start with a letter or number and use only lowercase letters, numbers, hyphens, or underscores"
  );

/**
 * Optional trimmed `altText` field: empty/whitespace strings normalize to `null`.
 */
export const mediaAltTextSchema = z
  .string()
  .trim()
  .max(
    MAX_MEDIA_ALT_TEXT_LENGTH,
    `Alt text must be ${MAX_MEDIA_ALT_TEXT_LENGTH} characters or fewer`
  )
  .transform((value) => (value.length === 0 ? null : value));

/**
 * Validated query params for `GET /api/admin/media`.
 */
export const mediaListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_MEDIA_PAGE_SIZE)
    .default(DEFAULT_MEDIA_PAGE_SIZE),
  q: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  folder: mediaFolderSchema.optional(),
});

export type MediaListQuery = z.infer<typeof mediaListQuerySchema>;

/**
 * Metadata fields accepted by `POST /api/admin/media/upload`.
 */
export const mediaUploadMetadataSchema = z.object({
  folder: mediaFolderSchema.default(DEFAULT_MEDIA_FOLDER),
  altText: mediaAltTextSchema.nullable().optional(),
});

/**
 * JSON body accepted by `POST /api/admin/media/import-url`.
 */
export const mediaImportUrlSchema = z.object({
  url: z
    .string()
    .trim()
    .url("Please provide a valid URL")
    .refine((value) => {
      try {
        return new URL(value).protocol === "https:";
      } catch {
        return false;
      }
    }, "Only https:// URLs are allowed"),
  folder: mediaFolderSchema.default(DEFAULT_MEDIA_FOLDER),
  altText: mediaAltTextSchema.nullable().optional(),
});

/**
 * JSON body accepted by `PATCH /api/admin/media/[id]`.
 * At least one of `altText` or `folder` must be present.
 */
export const mediaUpdateSchema = z
  .object({
    altText: mediaAltTextSchema.nullable().optional(),
    folder: mediaFolderSchema.optional(),
  })
  .refine(
    (data) => data.altText !== undefined || data.folder !== undefined,
    "Provide at least one field to update (altText or folder)"
  );

/**
 * Formats Zod v4 issues into a concise human readable message.
 */
export function formatZodError(error: z.ZodError): string {
  return error.issues
    .map((issue) =>
      issue.path.length > 0
        ? `${issue.path.join(".")}: ${issue.message}`
        : issue.message
    )
    .join("; ");
}
