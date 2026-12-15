/**
 * @fileoverview Client-side slug suggestion, tag parsing, form validation, and typed API helpers for `/admin/portfolio`.
 */

import type { z } from "zod";
import { isReservedPortfolioSlug } from "@/lib/cms/portfolio-slugs";
import {
  portfolioItemCreateSchema,
  portfolioItemUpdateSchema,
  type PortfolioItemCreateInput,
  type PortfolioItemDetailDto,
  type PortfolioItemSummaryDto,
} from "@/lib/validation/portfolio";
import {
  mapZodIssuesToFieldErrors,
  parseApiErrorToFieldMap,
} from "../../pages/components/types";
import {
  slugifyTitle,
  type PortfolioEditorFormValues,
  type PortfolioFieldErrors,
} from "./types";

const NON_NEGATIVE_INT_REGEX = /^\d+$/;

/**
 * Generates a normalized portfolio URL slug from a project title.
 */
export function suggestPortfolioSlug(title: string): string {
  return slugifyTitle(title);
}

/**
 * Normalizes a single tag string (trims whitespace, enforces 50-char ceiling).
 */
export function normalizePortfolioTag(raw: string): string {
  return raw.trim().slice(0, 50);
}

/**
 * Parses a comma-separated tag input string into unique, trimmed tags (capped at 20 total).
 */
export function parsePortfolioTagsInput(
  raw: string,
  existingTags: string[] = []
): string[] {
  const incoming = raw
    .split(",")
    .map(normalizePortfolioTag)
    .filter((tag) => tag.length > 0);
  return Array.from(new Set([...existingTags, ...incoming])).slice(0, 20);
}

export type ValidatePortfolioEditorResult =
  | { success: true; payload: PortfolioItemCreateInput }
  | { success: false; fieldErrors: PortfolioFieldErrors };

/**
 * Validates all portfolio editor fields client-side before submitting to `/api/admin/portfolio*`.
 * Mirrors server `portfolioItemCreateSchema` and `isReservedPortfolioSlug` rules and produces field-level error keys.
 */
export function validatePortfolioEditorForm(
  values: PortfolioEditorFormValues
): ValidatePortfolioEditorResult {
  const fieldErrors: PortfolioFieldErrors = {};
  const normalizedSlug = values.slug.trim().toLowerCase();

  // Validate sort order as a non-negative integer
  const trimmedSortOrder = values.sortOrderInput.trim();
  let parsedSortOrder = 0;
  if (!NON_NEGATIVE_INT_REGEX.test(trimmedSortOrder)) {
    fieldErrors.sortOrder = "Sort order must be an integer of 0 or greater.";
  } else {
    const candidateSortOrder = Number.parseInt(trimmedSortOrder, 10);
    if (!Number.isSafeInteger(candidateSortOrder) || candidateSortOrder < 0) {
      fieldErrors.sortOrder = "Sort order must be an integer of 0 or greater.";
    } else {
      parsedSortOrder = candidateSortOrder;
    }
  }

  // Validate deliverables (each entry must be non-empty when present, max 200 chars, max 30 items)
  const trimmedDeliverables = values.deliverables.map((item) => item.trim());
  if (trimmedDeliverables.length > 30) {
    fieldErrors["caseStudy.deliverables"] =
      "At most 30 deliverables are allowed.";
  }
  trimmedDeliverables.forEach((deliverable, index) => {
    if (deliverable.length === 0) {
      fieldErrors[`caseStudy.deliverables.${index}`] =
        "Deliverable cannot be empty.";
    } else if (deliverable.length > 200) {
      fieldErrors[`caseStudy.deliverables.${index}`] =
        "Deliverable must be 200 characters or fewer.";
    }
  });

  // Validate metrics (each row requires both label & value, max 20 items)
  const trimmedMetrics = values.metrics.map((metric) => ({
    label: metric.label.trim(),
    value: metric.value.trim(),
  }));
  if (trimmedMetrics.length > 20) {
    fieldErrors["caseStudy.metrics"] = "At most 20 metrics are allowed.";
  }
  trimmedMetrics.forEach((metric, index) => {
    if (metric.label.length === 0) {
      fieldErrors[`caseStudy.metrics.${index}.label`] =
        "Metric label is required.";
    } else if (metric.label.length > 80) {
      fieldErrors[`caseStudy.metrics.${index}.label`] =
        "Metric label must be 80 characters or fewer.";
    }
    if (metric.value.length === 0) {
      fieldErrors[`caseStudy.metrics.${index}.value`] =
        "Metric value is required.";
    } else if (metric.value.length > 120) {
      fieldErrors[`caseStudy.metrics.${index}.value`] =
        "Metric value must be 120 characters or fewer.";
    }
  });

  // Validate gallery items
  if (values.gallery.length > 30) {
    fieldErrors.gallery = "At most 30 gallery items are allowed.";
  }
  values.gallery.forEach((item, index) => {
    if (!item.mediaAssetId.trim()) {
      fieldErrors[`gallery.${index}.mediaAssetId`] =
        "Media asset ID is required.";
    }
    if (item.altText.trim().length > 200) {
      fieldErrors[`gallery.${index}.altText`] =
        "Alt text must be 200 characters or fewer.";
    }
    if (item.caption.trim().length > 300) {
      fieldErrors[`gallery.${index}.caption`] =
        "Caption must be 300 characters or fewer.";
    }
  });

  const hasCaseStudyData =
    values.caseStudyRole.trim().length > 0 ||
    values.caseStudyTimeline.trim().length > 0 ||
    values.caseStudyOverview.trim().length > 0 ||
    trimmedDeliverables.length > 0 ||
    trimmedMetrics.length > 0;

  const candidatePayload = {
    title: values.title,
    slug: normalizedSlug,
    clientName: values.clientName,
    category: values.category,
    summary: values.summary,
    challenge: values.challenge,
    solution: values.solution,
    projectUrl: values.projectUrl,
    tags: values.tags,
    isFeatured: values.isFeatured,
    sortOrder: parsedSortOrder,
    status: values.status,
    thumbnailId: values.thumbnailId,
    caseStudy: hasCaseStudyData
      ? {
          role: values.caseStudyRole,
          timeline: values.caseStudyTimeline,
          overview: values.caseStudyOverview,
          deliverables: trimmedDeliverables,
          metrics: trimmedMetrics,
        }
      : null,
    gallery: values.gallery.map((item) => ({
      mediaAssetId: item.mediaAssetId,
      altText: item.altText,
      caption: item.caption,
    })),
  };

  const parsed = portfolioItemCreateSchema.safeParse(candidatePayload);
  if (!parsed.success) {
    const zodErrors = mapZodIssuesToFieldErrors(parsed.error);
    for (const [key, message] of Object.entries(zodErrors)) {
      if (!fieldErrors[key]) {
        fieldErrors[key] = message;
      }
    }
  }

  if (normalizedSlug && isReservedPortfolioSlug(normalizedSlug)) {
    fieldErrors.slug = `Slug "${normalizedSlug}" is reserved and cannot be used for a portfolio item.`;
  }

  if (Object.keys(fieldErrors).length > 0 || !parsed.success) {
    return { success: false, fieldErrors };
  }

  return { success: true, payload: parsed.data };
}

/**
 * Parses API validation or domain error messages into inline field errors.
 */
export function parsePortfolioApiError(message: string): PortfolioFieldErrors {
  const map = parseApiErrorToFieldMap(message);
  const lower = message.toLowerCase();

  if (
    !map.slug &&
    lower.includes("slug") &&
    (lower.includes("reserved") || lower.includes("already exists"))
  ) {
    map.slug = message;
  }

  if (!map.projectUrl && lower.includes("project url")) {
    map.projectUrl = message;
  }

  if (!map.thumbnailId && lower.includes("thumbnail")) {
    map.thumbnailId = message;
  }

  if (!map.gallery && lower.includes("gallery media asset")) {
    map.gallery = message;
  }

  return map;
}

export async function savePortfolioItemRequest(
  mode: "create" | "edit",
  itemId: string | undefined,
  payload: PortfolioItemCreateInput
): Promise<
  | { ok: true; item: PortfolioItemDetailDto }
  | { ok: false; message: string; fieldErrors: PortfolioFieldErrors }
> {
  const url =
    mode === "create"
      ? "/api/admin/portfolio"
      : `/api/admin/portfolio/${itemId}`;
  const response = await fetch(url, {
    method: mode === "create" ? "POST" : "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const json = (await response.json().catch(() => ({}))) as {
    item?: PortfolioItemDetailDto;
    error?: string;
  };

  if (!response.ok || !json.item) {
    const message = json.error || "Failed to save portfolio project.";
    return {
      ok: false,
      message,
      fieldErrors: parsePortfolioApiError(message),
    };
  }

  return { ok: true, item: json.item };
}

export async function patchPortfolioItemRequest(
  itemId: string,
  payload: z.input<typeof portfolioItemUpdateSchema>
): Promise<PortfolioItemDetailDto> {
  const response = await fetch(`/api/admin/portfolio/${itemId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const json = (await response.json().catch(() => ({}))) as {
    item?: PortfolioItemDetailDto;
    error?: string;
  };

  if (!response.ok || !json.item) {
    throw new Error(json.error || "Failed to update portfolio project.");
  }

  return json.item;
}

export async function reorderPortfolioItemsRequest(
  orderedIds: string[]
): Promise<{ items: PortfolioItemSummaryDto[]; orderedIds: string[] }> {
  const response = await fetch("/api/admin/portfolio/reorder", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderedIds }),
  });

  const json = (await response.json().catch(() => ({}))) as {
    items?: PortfolioItemSummaryDto[];
    orderedIds?: string[];
    error?: string;
  };

  if (!response.ok || !Array.isArray(json.items)) {
    throw new Error(json.error || "Failed to reorder portfolio projects.");
  }

  return {
    items: json.items,
    orderedIds: Array.isArray(json.orderedIds)
      ? json.orderedIds
      : json.items.map((item) => item.id),
  };
}

export async function deletePortfolioItemRequest(itemId: string): Promise<void> {
  const response = await fetch(`/api/admin/portfolio/${itemId}`, {
    method: "DELETE",
  });

  const json = (await response.json().catch(() => ({}))) as {
    deleted?: boolean;
    error?: string;
  };

  if (!response.ok || !json.deleted) {
    throw new Error(json.error || "Failed to delete portfolio project.");
  }
}
