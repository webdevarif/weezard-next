/**
 * @fileoverview Client-side slug suggestion, tag parsing, form validation, and API request helpers for `/admin/blog`.
 */

import type { z } from "zod";
import { isReservedBlogSlug } from "@/lib/cms/blog-slugs";
import {
  blogPostCreateSchema,
  blogPostUpdateSchema,
  type BlogContentBlockDto,
  type BlogPostDetailDto,
  type BlogPublishStatusDto,
} from "@/lib/validation/blog";
import {
  mapZodIssuesToFieldErrors,
  parseApiErrorToFieldMap,
} from "../../pages/components/types";
import { fromDateTimeLocalValue, slugifyTitle } from "./types";

/**
 * Generates a normalized blog URL slug from an article title.
 */
export function suggestBlogSlug(title: string): string {
  return slugifyTitle(title);
}

/**
 * Normalizes a single tag string (trims whitespace, enforces 50-char ceiling).
 */
export function normalizeBlogTag(raw: string): string {
  return raw.trim().slice(0, 50);
}

/**
 * Parses a comma-separated tag input string into unique, trimmed tags (capped at 20 total).
 */
export function parseBlogTagsInput(raw: string, existingTags: string[] = []): string[] {
  const incoming = raw
    .split(",")
    .map(normalizeBlogTag)
    .filter((tag) => tag.length > 0);
  return Array.from(new Set([...existingTags, ...incoming])).slice(0, 20);
}

export interface ValidateBlogEditorFormArgs {
  mode: "create" | "edit";
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  tags: string[];
  isFeatured: boolean;
  readTimeMinutes: number;
  status: BlogPublishStatusDto;
  coverImageId: string | null;
  seoTitle: string;
  seoDescription: string;
  publishedAtInput: string;
  initialPublishedAt: string | null | undefined;
  authorName: string;
  authorRole: string;
  dateDisplay: string;
  blocks: BlogContentBlockDto[];
}

export type ValidateBlogEditorResult =
  | { success: true; payload: Record<string, unknown> }
  | { success: false; fieldErrors: Record<string, string> };

/**
 * Validates all blog post editor fields client-side before submitting to `/api/admin/blog*`.
 * Mirrors server `blogPostCreateSchema` and `isReservedBlogSlug` rules and produces field-level error keys.
 */
export function validateBlogEditorForm(
  args: ValidateBlogEditorFormArgs
): ValidateBlogEditorResult {
  const fieldErrors: Record<string, string> = {};
  const normalizedSlug = args.slug.trim().toLowerCase();

  // Validate readTimeMinutes cleanly even if state briefly holds NaN
  const normalizedReadTime = Number.isFinite(args.readTimeMinutes)
    ? Math.trunc(args.readTimeMinutes)
    : 0;

  if (normalizedReadTime < 1 || normalizedReadTime > 120) {
    fieldErrors.readTimeMinutes = "Read time must be a whole number between 1 and 120 minutes.";
  }

  let resolvedPublishedAtInput: string | null | undefined;
  const trimmedPublishedAt = args.publishedAtInput.trim();
  if (trimmedPublishedAt.length > 0) {
    const iso = fromDateTimeLocalValue(trimmedPublishedAt);
    if (!iso) {
      fieldErrors.publishedAt = "Published date must be a valid date and time.";
    } else {
      resolvedPublishedAtInput = iso;
    }
  } else if (args.mode === "edit") {
    // Only send `null` on PATCH when clearing a previously stored timestamp;
    // keep `undefined` when already empty so server can auto-set on publish.
    resolvedPublishedAtInput = args.initialPublishedAt ? null : undefined;
  } else {
    resolvedPublishedAtInput = null;
  }

  // Ensure list items that are empty produce actionable block errors
  const sanitizedBlocks = args.blocks.map((block) => {
    if (block.type === "list") {
      return {
        ...block,
        items: block.items.map((item) => item.trim()),
      };
    }
    return block;
  });

  if (sanitizedBlocks.length === 0) {
    fieldErrors["content.blocks"] = "At least one content block is required.";
  }

  const candidatePayload = {
    title: args.title,
    slug: normalizedSlug,
    excerpt: args.excerpt,
    category: args.category,
    tags: args.tags,
    isFeatured: args.isFeatured,
    readTimeMinutes: normalizedReadTime,
    status: args.status,
    coverImageId: args.coverImageId,
    seoTitle: args.seoTitle,
    seoDescription: args.seoDescription,
    publishedAt: resolvedPublishedAtInput,
    content: {
      authorName: args.authorName,
      authorRole: args.authorRole,
      dateDisplay: args.dateDisplay,
      blocks: sanitizedBlocks,
    },
  };

  const parsed = blogPostCreateSchema.safeParse(candidatePayload);
  if (!parsed.success) {
    const zodErrors = mapZodIssuesToFieldErrors(parsed.error);
    for (const [key, message] of Object.entries(zodErrors)) {
      if (!fieldErrors[key]) {
        fieldErrors[key] = message;
      }
    }
  }

  if (normalizedSlug && isReservedBlogSlug(normalizedSlug)) {
    fieldErrors.slug = `Slug "${normalizedSlug}" is reserved and cannot be used for a blog post.`;
  }

  if (Object.keys(fieldErrors).length > 0 || !parsed.success) {
    return { success: false, fieldErrors };
  }

  // Build final request payload; omit `publishedAt` when undefined on PATCH
  const finalPayload: Record<string, unknown> = {
    ...parsed.data,
    publishedAt:
      args.mode === "edit" && resolvedPublishedAtInput === undefined
        ? undefined
        : parsed.data.publishedAt instanceof Date
          ? parsed.data.publishedAt.toISOString()
          : parsed.data.publishedAt,
  };

  if (finalPayload.publishedAt === undefined) {
    delete finalPayload.publishedAt;
  }

  return { success: true, payload: finalPayload };
}

/**
 * Parses API error text into inline field errors when formatted as `path: message`
 * or when recognizable domain errors (duplicate slug, reserved slug, cover image) occur.
 */
export function parseBlogApiErrorToFieldMap(
  message: string
): Record<string, string> {
  const map = parseApiErrorToFieldMap(message);
  const lower = message.toLowerCase();
  if (
    !map.slug &&
    (lower.includes("slug") && (lower.includes("reserved") || lower.includes("already exists")))
  ) {
    map.slug = message;
  }
  if (!map.coverImageId && lower.includes("cover image")) {
    map.coverImageId = message;
  }
  return map;
}

export async function saveBlogPostRequest(
  mode: "create" | "edit",
  postId: string | undefined,
  payload: Record<string, unknown>
): Promise<
  | { ok: true; item: BlogPostDetailDto }
  | { ok: false; message: string; fieldErrors: Record<string, string> }
> {
  const url = mode === "create" ? "/api/admin/blog" : `/api/admin/blog/${postId}`;
  const response = await fetch(url, {
    method: mode === "create" ? "POST" : "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const json = (await response.json().catch(() => ({}))) as {
    item?: BlogPostDetailDto;
    error?: string;
  };

  if (!response.ok || !json.item) {
    const message = json.error || "Failed to save blog post.";
    return {
      ok: false,
      message,
      fieldErrors: parseBlogApiErrorToFieldMap(message),
    };
  }

  return { ok: true, item: json.item };
}

export async function patchBlogPostRequest(
  postId: string,
  payload: z.input<typeof blogPostUpdateSchema>
): Promise<BlogPostDetailDto> {
  const response = await fetch(`/api/admin/blog/${postId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = (await response.json().catch(() => ({}))) as {
    item?: BlogPostDetailDto;
    error?: string;
  };
  if (!response.ok || !json.item) {
    throw new Error(json.error || "Failed to update blog post.");
  }
  return json.item;
}

export async function deleteBlogPostRequest(postId: string): Promise<void> {
  const response = await fetch(`/api/admin/blog/${postId}`, {
    method: "DELETE",
  });
  const json = (await response.json().catch(() => ({}))) as {
    deleted?: boolean;
    error?: string;
  };
  if (!response.ok || !json.deleted) {
    throw new Error(json.error || "Failed to delete blog post.");
  }
}
