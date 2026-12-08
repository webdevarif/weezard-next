/**
 * @fileoverview Shared UI types, filter constants, status badge maps, and form hydration helpers for `/admin/portfolio`.
 */

import type {
  PortfolioItemDetailDto,
  PortfolioItemSummaryDto,
  PortfolioPublishStatusDto,
  PortfolioThumbnailDto,
} from "@/lib/validation/portfolio";
import {
  formatAdminDate,
  isPreviewableImageUrl,
  slugifyTitle,
  STATUS_BADGE_MAP,
  type MediaPickerCallback,
} from "../../pages/components/types";

export {
  formatAdminDate,
  isPreviewableImageUrl,
  slugifyTitle,
  STATUS_BADGE_MAP,
  type MediaPickerCallback,
};

export interface PortfolioListResponse {
  items: PortfolioItemSummaryDto[];
  categories: string[];
  allOrderedIds: string[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type PortfolioStatusFilter = "ALL" | PortfolioPublishStatusDto;

export type PortfolioFeaturedFilter = "ALL" | "FEATURED" | "STANDARD";

export type PortfolioMediaPickerTarget =
  | { type: "thumbnail" }
  | { type: "gallery" };

export interface PortfolioGalleryDraftItem {
  localKey: string;
  mediaAssetId: string;
  mediaAsset: PortfolioThumbnailDto;
  altText: string;
  caption: string;
}

export interface PortfolioMetricDraft {
  localKey: string;
  label: string;
  value: string;
}

export interface PortfolioEditorFormValues {
  title: string;
  slug: string;
  clientName: string;
  category: string;
  summary: string;
  challenge: string;
  solution: string;
  projectUrl: string;
  tags: string[];
  isFeatured: boolean;
  sortOrderInput: string;
  status: PortfolioPublishStatusDto;
  thumbnailId: string | null;
  thumbnail: PortfolioThumbnailDto | null;
  caseStudyRole: string;
  caseStudyTimeline: string;
  caseStudyOverview: string;
  deliverables: string[];
  metrics: PortfolioMetricDraft[];
  gallery: PortfolioGalleryDraftItem[];
}

export type PortfolioFieldErrors = Record<string, string>;

let localKeyCounter = 0;

/**
 * Generates a unique client-side React key for draft gallery rows and metrics.
 */
export function createPortfolioDraftKey(prefix: string): string {
  localKeyCounter += 1;
  return `${prefix}-${Date.now()}-${localKeyCounter}`;
}

/**
 * Creates initial form values for `/admin/portfolio/new` or hydrates from an existing `PortfolioItemDetailDto`.
 */
export function createInitialPortfolioFormValues(
  initialItem?: PortfolioItemDetailDto,
  nextSortOrder = 0
): PortfolioEditorFormValues {
  if (!initialItem) {
    return {
      title: "",
      slug: "",
      clientName: "",
      category: "",
      summary: "",
      challenge: "",
      solution: "",
      projectUrl: "",
      tags: [],
      isFeatured: false,
      sortOrderInput: String(Math.max(0, Math.trunc(nextSortOrder))),
      status: "DRAFT",
      thumbnailId: null,
      thumbnail: null,
      caseStudyRole: "",
      caseStudyTimeline: "",
      caseStudyOverview: "",
      deliverables: [],
      metrics: [],
      gallery: [],
    };
  }

  return {
    title: initialItem.title,
    slug: initialItem.slug,
    clientName: initialItem.clientName,
    category: initialItem.category,
    summary: initialItem.summary,
    challenge: initialItem.challenge,
    solution: initialItem.solution,
    projectUrl: initialItem.projectUrl ?? "",
    tags: [...initialItem.tags],
    isFeatured: initialItem.isFeatured,
    sortOrderInput: String(initialItem.sortOrder),
    status: initialItem.status,
    thumbnailId: initialItem.thumbnailId ?? null,
    thumbnail: initialItem.thumbnail ?? null,
    caseStudyRole: initialItem.caseStudy?.role ?? "",
    caseStudyTimeline: initialItem.caseStudy?.timeline ?? "",
    caseStudyOverview: initialItem.caseStudy?.overview ?? "",
    deliverables: [...(initialItem.caseStudy?.deliverables ?? [])],
    metrics: (initialItem.caseStudy?.metrics ?? []).map((metric, idx) => ({
      localKey: `metric-${idx}-${metric.label}`,
      label: metric.label,
      value: metric.value,
    })),
    gallery: (initialItem.gallery ?? []).map((entry) => ({
      localKey: entry.id || createPortfolioDraftKey("gallery"),
      mediaAssetId: entry.mediaAssetId,
      mediaAsset: entry.mediaAsset,
      altText: entry.altText ?? "",
      caption: entry.caption ?? "",
    })),
  };
}
