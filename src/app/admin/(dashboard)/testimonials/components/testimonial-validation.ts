/**
 * @fileoverview Client-side Zod validation and typed fetch helpers for `/admin/testimonials`.
 * Guarantees `source`, `externalId`, and `syncedAt` are never included in `POST` or `PATCH` payloads.
 */

import type { z } from "zod";
import {
  testimonialCreateSchema,
  testimonialUpdateSchema,
  type TestimonialCategoryDto,
  type TestimonialCreateInput,
  type TestimonialDto,
} from "@/lib/validation/testimonials";
import {
  mapZodIssuesToFieldErrors,
  parseApiErrorToFieldMap,
} from "../../pages/components/types";
import type {
  GoogleSyncResult,
  TestimonialEditorFormValues,
  TestimonialFieldErrors,
} from "./types";

const NON_NEGATIVE_INT_REGEX = /^\d+$/;

export type ValidateTestimonialEditorResult =
  | { success: true; payload: TestimonialCreateInput }
  | { success: false; fieldErrors: TestimonialFieldErrors };

/**
 * Normalizes optional string inputs (`""` -> `null`) and validates testimonial editor fields.
 * Never outputs `source`, `externalId`, or `syncedAt`.
 */
export function validateTestimonialEditorForm(
  values: TestimonialEditorFormValues
): ValidateTestimonialEditorResult {
  const fieldErrors: TestimonialFieldErrors = {};

  const trimmedRating = values.rating.trim();
  const parsedRating = Number(trimmedRating);
  if (
    trimmedRating.length === 0 ||
    !Number.isFinite(parsedRating) ||
    parsedRating < 1 ||
    parsedRating > 5
  ) {
    fieldErrors.rating = "Rating must be between 1 and 5.";
  }

  const trimmedSortOrder = values.sortOrderInput.trim();
  let parsedSortOrder: number | undefined;
  if (trimmedSortOrder.length > 0) {
    if (!NON_NEGATIVE_INT_REGEX.test(trimmedSortOrder)) {
      fieldErrors.sortOrder = "Sort order must be an integer of 0 or greater.";
    } else {
      const candidate = Number.parseInt(trimmedSortOrder, 10);
      if (!Number.isSafeInteger(candidate) || candidate < 0) {
        fieldErrors.sortOrder =
          "Sort order must be an integer of 0 or greater.";
      } else {
        parsedSortOrder = candidate;
      }
    }
  }

  const normalizeOptionalText = (raw: string): string | null => {
    const trimmed = raw.trim();
    return trimmed.length === 0 ? null : trimmed;
  };

  const candidatePayload: Record<string, unknown> = {
    authorName: values.authorName,
    authorRole: normalizeOptionalText(values.authorRole),
    companyName: normalizeOptionalText(values.companyName),
    category: values.category,
    authorAvatarUrl: normalizeOptionalText(values.authorAvatarUrl),
    rating: Number.isFinite(parsedRating) ? parsedRating : 5,
    quote: values.quote,
    status: values.status,
    isFeatured: values.isFeatured,
  };

  if (parsedSortOrder !== undefined) {
    candidatePayload.sortOrder = parsedSortOrder;
  }

  const parsed = testimonialCreateSchema.safeParse(candidatePayload);
  if (!parsed.success) {
    const zodErrors = mapZodIssuesToFieldErrors(parsed.error);
    for (const [key, message] of Object.entries(zodErrors)) {
      if (!fieldErrors[key]) {
        fieldErrors[key] = message;
      }
    }
  }

  if (Object.keys(fieldErrors).length > 0 || !parsed.success) {
    return { success: false, fieldErrors };
  }

  return { success: true, payload: parsed.data };
}

/**
 * Parses API validation messages into field-level inline errors.
 */
export function parseTestimonialApiError(
  message: string
): TestimonialFieldErrors {
  const map = parseApiErrorToFieldMap(message);
  const lower = message.toLowerCase();

  if (!map.authorAvatarUrl && lower.includes("avatar")) {
    map.authorAvatarUrl = message;
  }
  if (!map.authorName && lower.includes("author name")) {
    map.authorName = message;
  }
  if (!map.quote && lower.includes("quote")) {
    map.quote = message;
  }

  return map;
}

export async function saveTestimonialRequest(
  mode: "create" | "edit",
  testimonialId: string | undefined,
  payload: TestimonialCreateInput
): Promise<
  | { ok: true; item: TestimonialDto }
  | { ok: false; message: string; fieldErrors: TestimonialFieldErrors }
> {
  // Strip any unexpected provenance keys defensively; schema already excludes them.
  const safeBody: TestimonialCreateInput = {
    authorName: payload.authorName,
    authorRole: payload.authorRole ?? null,
    companyName: payload.companyName ?? null,
    category: payload.category,
    authorAvatarUrl: payload.authorAvatarUrl ?? null,
    rating: payload.rating,
    quote: payload.quote,
    status: payload.status,
    isFeatured: payload.isFeatured,
    ...(payload.sortOrder !== undefined ? { sortOrder: payload.sortOrder } : {}),
  };

  const url =
    mode === "create"
      ? "/api/admin/testimonials"
      : `/api/admin/testimonials/${testimonialId}`;

  const response = await fetch(url, {
    method: mode === "create" ? "POST" : "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(safeBody),
  });

  const json = (await response.json().catch(() => ({}))) as {
    item?: TestimonialDto;
    error?: string;
  };

  if (!response.ok || !json.item) {
    const message = json.error || "Failed to save testimonial.";
    return {
      ok: false,
      message,
      fieldErrors: parseTestimonialApiError(message),
    };
  }

  return { ok: true, item: json.item };
}

export async function patchTestimonialRequest(
  testimonialId: string,
  payload: z.input<typeof testimonialUpdateSchema>
): Promise<TestimonialDto> {
  const response = await fetch(`/api/admin/testimonials/${testimonialId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const json = (await response.json().catch(() => ({}))) as {
    item?: TestimonialDto;
    error?: string;
  };

  if (!response.ok || !json.item) {
    throw new Error(json.error || "Failed to update testimonial.");
  }

  return json.item;
}

export async function reorderTestimonialsRequest(
  orderedIds: string[]
): Promise<{ items: TestimonialDto[]; orderedIds: string[] }> {
  const response = await fetch("/api/admin/testimonials/reorder", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderedIds }),
  });

  const json = (await response.json().catch(() => ({}))) as {
    items?: TestimonialDto[];
    orderedIds?: string[];
    error?: string;
  };

  if (!response.ok || !Array.isArray(json.items)) {
    throw new Error(json.error || "Failed to reorder testimonials.");
  }

  return {
    items: json.items,
    orderedIds: Array.isArray(json.orderedIds)
      ? json.orderedIds
      : json.items.map((item) => item.id),
  };
}

export async function deleteTestimonialRequest(
  testimonialId: string
): Promise<void> {
  const response = await fetch(`/api/admin/testimonials/${testimonialId}`, {
    method: "DELETE",
  });

  const json = (await response.json().catch(() => ({}))) as {
    deleted?: boolean;
    error?: string;
  };

  if (!response.ok || !json.deleted) {
    throw new Error(json.error || "Failed to delete testimonial.");
  }
}

export async function syncGoogleReviewsRequest(payload: {
  defaultCategory: TestimonialCategoryDto;
  autoApprove: boolean;
}): Promise<GoogleSyncResult> {
  const response = await fetch("/api/admin/testimonials/sync-google", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const json = (await response.json().catch(() => ({}))) as
    | (GoogleSyncResult & { error?: string })
    | undefined;

  if (!response.ok || !json || typeof json.created !== "number") {
    throw new Error(json?.error || "Failed to sync Google reviews.");
  }

  return json;
}
