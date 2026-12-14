/**
 * @fileoverview Shared UI helpers, status badge mappings, and error formatters for `/admin/pages`.
 */

import type { z } from "zod";
import type { MediaAssetDto } from "../../media/types";
import type { PageSummaryDto, PublishStatusDto } from "@/lib/validation/pages";

export interface PagesListResponse {
  items: PageSummaryDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type MediaPickerCallback = (asset: MediaAssetDto) => void;

export const STATUS_BADGE_MAP: Record<
  PublishStatusDto,
  { label: string; className: string }
> = {
  PUBLISHED: {
    label: "Published",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  DRAFT: {
    label: "Draft",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  ARCHIVED: {
    label: "Archived",
    className: "border-slate-200 bg-slate-100 text-slate-700",
  },
};

/**
 * Generates a URL-safe lowercase hyphenated slug from a page title.
 */
export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

/**
 * Formats an ISO timestamp for admin tables.
 */
export function formatAdminDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

/**
 * Returns true when `src` is a root-relative path or http(s) URL safe to preview in an `<img>`.
 */
export function isPreviewableImageUrl(src: string | undefined | null): boolean {
  if (!src) return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//") && !trimmed.startsWith("/\\");
  }
  return trimmed.startsWith("https://") || trimmed.startsWith("http://");
}

/**
 * Converts a ZodError into a `path -> message` lookup map.
 */
export function mapZodIssuesToFieldErrors(
  error: z.ZodError,
  prefix = ""
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of error.issues) {
    const joined = issue.path.map((segment) => String(segment)).join(".");
    const fullPath = prefix ? (joined ? `${prefix}.${joined}` : prefix) : joined;
    if (fullPath && !map[fullPath]) {
      map[fullPath] = issue.message;
    } else if (!fullPath && !map._form) {
      map._form = issue.message;
    }
  }
  return map;
}

/**
 * Parses semicolon-delimited API validation error strings into inline path errors when formatted as `path: message`.
 * When `knownSectionKeys` is provided, unprefixed paths starting with a known section key are prefixed with `sections.`.
 */
export function parseApiErrorToFieldMap(
  message: string,
  knownSectionKeys?: Iterable<string>
): Record<string, string> {
  const sectionKeySet = knownSectionKeys
    ? knownSectionKeys instanceof Set
      ? knownSectionKeys
      : new Set(knownSectionKeys)
    : null;
  const map: Record<string, string> = {};
  for (const part of message.split("; ")) {
    const colonIndex = part.indexOf(": ");
    if (colonIndex > 0) {
      const path = part.slice(0, colonIndex).trim();
      const text = part.slice(colonIndex + 2).trim();
      if (path && text && !path.includes(" ")) {
        const rootSegment = path.split(".")[0];
        const targetPath =
          sectionKeySet &&
          !path.startsWith("sections.") &&
          sectionKeySet.has(rootSegment)
            ? `sections.${path}`
            : path;
        if (!map[targetPath]) {
          map[targetPath] = text;
        }
      }
    }
  }
  return map;
}
