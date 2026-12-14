/**
 * @fileoverview Shared UI types, filter constants, status/source badge maps, and form hydration helpers for `/admin/testimonials`.
 */

import { TESTIMONIAL_CATEGORIES } from "@/lib/validation/cms";
import type {
  TestimonialDto,
  TestimonialSourceDto,
  TestimonialStatusDto,
} from "@/lib/validation/testimonials";
import {
  formatAdminDate,
  isPreviewableImageUrl,
} from "../../pages/components/types";

export { formatAdminDate, isPreviewableImageUrl };

export interface GoogleSyncState {
  configured: boolean;
  lastSyncedAt: string | null;
}

export interface TestimonialsListResponse {
  items: TestimonialDto[];
  allOrderedIds: string[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  googleSync: GoogleSyncState;
}

export interface GoogleSyncResult {
  created: number;
  updated: number;
  skipped: number;
  syncedAt: string;
  placeName: string | null;
  items: TestimonialDto[];
}

export type TestimonialStatusFilter = "ALL" | TestimonialStatusDto;
export type TestimonialSourceFilter = "ALL" | TestimonialSourceDto;
export type TestimonialFeaturedFilter = "ALL" | "FEATURED" | "STANDARD";

export interface TestimonialEditorFormValues {
  authorName: string;
  authorRole: string;
  companyName: string;
  category: (typeof TESTIMONIAL_CATEGORIES)[number];
  rating: string;
  quote: string;
  authorAvatarUrl: string;
  status: TestimonialStatusDto;
  isFeatured: boolean;
  sortOrderInput: string;
}

export type TestimonialFieldErrors = Record<string, string>;

export const TESTIMONIAL_STATUS_BADGE_MAP: Record<
  TestimonialStatusDto,
  { label: string; className: string }
> = {
  APPROVED: {
    label: "Approved",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  PENDING: {
    label: "Pending",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  HIDDEN: {
    label: "Hidden",
    className: "border-slate-200 bg-slate-100 text-slate-700",
  },
};

export const TESTIMONIAL_SOURCE_BADGE_MAP: Record<
  TestimonialSourceDto,
  { label: string; className: string }
> = {
  MANUAL: {
    label: "Manual",
    className: "border-slate-200 bg-slate-50 text-navy",
  },
  GOOGLE: {
    label: "Google",
    className: "border-blue/25 bg-blue/10 text-blue",
  },
};

/**
 * Computes up to two uppercase initials from an author name for avatar fallback badges.
 */
export function getAuthorInitials(authorName: string): string {
  const parts = authorName
    .trim()
    .split(/\s+/)
    .filter((segment) => segment.length > 0);
  if (parts.length === 0) return "?";
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Formats an ISO timestamp with date and time for Google sync provenance displays.
 */
export function formatSyncTimestamp(iso: string | null | undefined): string {
  if (!iso) return "Never synced";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Never synced";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function resolveCategoryDefault(
  category: string | undefined
): (typeof TESTIMONIAL_CATEGORIES)[number] {
  if (
    category &&
    (TESTIMONIAL_CATEGORIES as readonly string[]).includes(category)
  ) {
    return category as (typeof TESTIMONIAL_CATEGORIES)[number];
  }
  return "Website Design";
}

/**
 * Builds initial form state for `/admin/testimonials/new` or hydrates an existing `TestimonialDto`.
 */
export function createInitialTestimonialFormValues(
  initialTestimonial?: TestimonialDto,
  nextSortOrder = 0
): TestimonialEditorFormValues {
  if (!initialTestimonial) {
    return {
      authorName: "",
      authorRole: "",
      companyName: "",
      category: "Website Design",
      rating: "5",
      quote: "",
      authorAvatarUrl: "",
      status: "APPROVED",
      isFeatured: false,
      sortOrderInput: String(Math.max(0, Math.trunc(nextSortOrder))),
    };
  }

  return {
    authorName: initialTestimonial.authorName,
    authorRole: initialTestimonial.authorRole ?? "",
    companyName: initialTestimonial.companyName ?? "",
    category: resolveCategoryDefault(initialTestimonial.category),
    rating: String(initialTestimonial.rating),
    quote: initialTestimonial.quote,
    authorAvatarUrl: initialTestimonial.authorAvatarUrl ?? "",
    status: initialTestimonial.status,
    isFeatured: initialTestimonial.isFeatured,
    sortOrderInput: String(initialTestimonial.sortOrder),
  };
}
