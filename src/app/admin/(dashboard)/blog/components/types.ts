/**
 * @fileoverview Shared UI types, filter constants, and date/content helpers for `/admin/blog`.
 */

import type {
  BlogContentBlockDto,
  BlogContentDto,
  BlogPostSummaryDto,
  BlogPublishStatusDto,
} from "@/lib/validation/blog";
import { DEFAULT_BLOG_AUTHOR_NAME } from "@/lib/validation/blog";

export {
  formatAdminDate,
  isPreviewableImageUrl,
  slugifyTitle,
  STATUS_BADGE_MAP,
  type MediaPickerCallback,
} from "../../pages/components/types";

export interface BlogListResponse {
  items: BlogPostSummaryDto[];
  categories: string[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type BlogFeaturedFilter = "ALL" | "FEATURED" | "STANDARD";

export type BlogStatusFilter = "ALL" | BlogPublishStatusDto;

export type BlogBlockType = BlogContentBlockDto["type"];

export type BlogMediaPickerTarget =
  | { type: "cover" }
  | { type: "block"; index: number };

/**
 * Formats an ISO date string into an HTML `datetime-local` input value (`YYYY-MM-DDTHH:mm`).
 */
export function toDateTimeLocalValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * Converts a `datetime-local` input value to an ISO-8601 UTC string, or returns `null` when empty.
 */
export function fromDateTimeLocalValue(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

/**
 * Normalizes a single unknown JSON block into a well-typed `BlogContentBlockDto`, or `null` if unrecognizable.
 */
function normalizeSingleBlock(raw: unknown): BlogContentBlockDto | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Record<string, unknown>;

  switch (candidate.type) {
    case "paragraph":
      return {
        type: "paragraph",
        text: typeof candidate.text === "string" ? candidate.text : "",
      };
    case "heading":
      return {
        type: "heading",
        level: candidate.level === 3 ? 3 : 2,
        text: typeof candidate.text === "string" ? candidate.text : "",
      };
    case "list":
      return {
        type: "list",
        ordered: Boolean(candidate.ordered),
        items: Array.isArray(candidate.items)
          ? candidate.items.map((item) => (typeof item === "string" ? item : ""))
          : [""],
      };
    case "image":
      return {
        type: "image",
        src: typeof candidate.src === "string" ? candidate.src : "",
        alt: typeof candidate.alt === "string" ? candidate.alt : "",
        caption:
          typeof candidate.caption === "string" ? candidate.caption : undefined,
      };
    case "quote":
      return {
        type: "quote",
        text: typeof candidate.text === "string" ? candidate.text : "",
        author:
          typeof candidate.author === "string" ? candidate.author : undefined,
      };
    default:
      return null;
  }
}

/**
 * Safely normalizes Prisma `BlogPost.content` JSON into `BlogContentDto` for editor hydration.
 */
export function normalizeBlogContentForEditor(
  rawContent: unknown,
  fallbackAuthorName = DEFAULT_BLOG_AUTHOR_NAME
): BlogContentDto {
  const obj =
    rawContent && typeof rawContent === "object"
      ? (rawContent as Record<string, unknown>)
      : {};

  const authorName =
    typeof obj.authorName === "string" && obj.authorName.trim().length > 0
      ? obj.authorName.trim()
      : fallbackAuthorName;

  const authorRole =
    typeof obj.authorRole === "string" && obj.authorRole.trim().length > 0
      ? obj.authorRole.trim()
      : undefined;

  const dateDisplay =
    typeof obj.dateDisplay === "string" && obj.dateDisplay.trim().length > 0
      ? obj.dateDisplay.trim()
      : undefined;

  const rawBlocks = Array.isArray(obj.blocks) ? obj.blocks : [];
  const blocks = rawBlocks
    .map(normalizeSingleBlock)
    .filter((block): block is BlogContentBlockDto => block !== null);

  return {
    authorName,
    authorRole,
    dateDisplay,
    blocks:
      blocks.length > 0
        ? blocks
        : [{ type: "paragraph", text: "" }],
  };
}

/**
 * Creates a fresh default block for the requested block variant.
 */
export function createEmptyBlogBlock(type: BlogBlockType): BlogContentBlockDto {
  switch (type) {
    case "paragraph":
      return { type: "paragraph", text: "" };
    case "heading":
      return { type: "heading", level: 2, text: "" };
    case "list":
      return { type: "list", ordered: false, items: [""] };
    case "image":
      return { type: "image", src: "", alt: "", caption: "" };
    case "quote":
      return { type: "quote", text: "", author: "" };
  }
}
