/**
 * @fileoverview Google Places API (New v1) live reviews sync client, idempotent upserter, and rate limiter.
 */

import { createHash } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";
import { getClientIp } from "@/lib/media/rate-limit";
import { safeAssetUrlSchema } from "@/lib/validation/cms";
import { googlePlacesEnvSchema, parseEnv } from "@/lib/validation/env";
import {
  type TestimonialCategoryDto,
  type TestimonialDto,
  toTestimonialDto,
} from "@/lib/validation/testimonials";

const GOOGLE_PLACES_TIMEOUT_MS = 10_000;
const GOOGLE_PLACES_FIELD_MASK =
  "id,displayName,rating,userRatingCount,reviews";

const SYNC_RATE_LIMIT_WINDOW_MS = 60_000;
const SYNC_RATE_LIMIT_MAX_REQUESTS = 10;
const syncRequestLog = new Map<string, number[]>();

export class GooglePlacesNotConfiguredError extends Error {
  readonly status = 503;
  readonly code = "GOOGLE_PLACES_NOT_CONFIGURED";

  constructor(
    message = "Google Places API is not configured. Set GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID."
  ) {
    super(message);
    this.name = "GooglePlacesNotConfiguredError";
  }
}

export class GooglePlacesUpstreamError extends Error {
  readonly status = 502;

  constructor(message: string) {
    super(message);
    this.name = "GooglePlacesUpstreamError";
  }
}

export class GoogleSyncRateLimitError extends Error {
  readonly status = 429;
  readonly retryAfter: number;
  readonly headers: Record<string, string>;

  constructor(retryAfter: number) {
    super("Google reviews sync rate limit exceeded. Please try again shortly.");
    this.name = "GoogleSyncRateLimitError";
    this.retryAfter = retryAfter;
    this.headers = { "Retry-After": String(retryAfter) };
  }
}

/**
 * Enforces an in-memory sliding window rate limit (10 requests per 60s) keyed by `${userId}:${ip}`.
 */
export function enforceGoogleSyncRateLimit(
  userId: string,
  request: Request
): void {
  const ip = getClientIp(request);
  const key = `${userId}:${ip}`;
  const now = Date.now();
  const windowStart = now - SYNC_RATE_LIMIT_WINDOW_MS;

  // Prune stale entries when map grows to keep memory bounded.
  if (syncRequestLog.size > 1000) {
    for (const [entryKey, timestamps] of syncRequestLog.entries()) {
      const active = timestamps.filter((ts) => ts > windowStart);
      if (active.length === 0) {
        syncRequestLog.delete(entryKey);
      } else {
        syncRequestLog.set(entryKey, active);
      }
    }
  }

  const recent = (syncRequestLog.get(key) ?? []).filter(
    (ts) => ts > windowStart
  );

  if (recent.length >= SYNC_RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfter = Math.max(
      1,
      Math.ceil((oldest + SYNC_RATE_LIMIT_WINDOW_MS - now) / 1000)
    );
    syncRequestLog.set(key, recent);
    throw new GoogleSyncRateLimitError(retryAfter);
  }

  recent.push(now);
  syncRequestLog.set(key, recent);
}

/**
 * Clears the in-memory Google sync rate limit log (for unit tests).
 */
export function resetGoogleSyncRateLimitForTesting(): void {
  syncRequestLog.clear();
}

interface GooglePlacesReviewPayload {
  name?: unknown;
  rating?: unknown;
  publishTime?: unknown;
  text?: { text?: unknown } | null;
  originalText?: { text?: unknown } | null;
  authorAttribution?: {
    displayName?: unknown;
    photoUri?: unknown;
  } | null;
}

interface GooglePlacesResponsePayload {
  id?: unknown;
  displayName?: { text?: unknown } | string | null;
  rating?: unknown;
  userRatingCount?: unknown;
  reviews?: unknown;
}

export interface SyncGoogleReviewsOptions {
  defaultCategory?: TestimonialCategoryDto;
  autoApprove?: boolean;
  fetchImpl?: typeof fetch;
  env?: Record<string, string | undefined>;
}

export interface SyncGoogleReviewsResult {
  created: number;
  updated: number;
  skipped: number;
  syncedAt: string;
  placeName: string | null;
  items: TestimonialDto[];
}

function scrubApiKey(message: string, apiKey: string): string {
  if (!apiKey) return message;
  return message.split(apiKey).join("[REDACTED]");
}

function isPrismaUniqueError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return error.code === "P2002";
  }
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

function extractPlaceName(payload: GooglePlacesResponsePayload): string | null {
  if (typeof payload.displayName === "string") {
    const trimmed = payload.displayName.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (
    payload.displayName &&
    typeof payload.displayName === "object" &&
    typeof payload.displayName.text === "string"
  ) {
    const trimmed = payload.displayName.text.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
}

function resolveExternalId(
  review: GooglePlacesReviewPayload,
  placeId: string,
  authorName: string,
  quote: string
): string {
  if (typeof review.name === "string" && review.name.trim().length > 0) {
    return `google:${review.name.trim()}`;
  }
  const publishTime =
    typeof review.publishTime === "string" ? review.publishTime.trim() : "";
  const digest = createHash("sha256")
    .update(`${placeId}|${authorName}|${publishTime}|${quote}`)
    .digest("hex");
  return `google:hash:${digest}`;
}

function clampRating(rawRating: unknown): number {
  if (typeof rawRating !== "number" || !Number.isFinite(rawRating)) {
    return 5;
  }
  return Math.min(5, Math.max(1, rawRating));
}

function validateGoogleAvatar(rawPhotoUri: unknown): string | null {
  if (typeof rawPhotoUri !== "string") return null;
  const trimmed = rawPhotoUri.trim();
  if (!trimmed) return null;
  const parsed = safeAssetUrlSchema.safeParse(trimmed);
  return parsed.success ? parsed.data : null;
}

/**
 * Fetches reviews for the configured Google Place (Places API New v1) and upserts them by `externalId`.
 */
export async function syncGoogleReviews(
  options: SyncGoogleReviewsOptions = {}
): Promise<SyncGoogleReviewsResult> {
  let config: { GOOGLE_PLACES_API_KEY: string; GOOGLE_PLACE_ID: string };
  try {
    config = parseEnv(googlePlacesEnvSchema, options.env ?? process.env);
  } catch {
    throw new GooglePlacesNotConfiguredError();
  }

  const apiKey = config.GOOGLE_PLACES_API_KEY;
  const placeId = config.GOOGLE_PLACE_ID;
  const defaultCategory: TestimonialCategoryDto =
    options.defaultCategory ?? "Website Design";
  const autoApprove = options.autoApprove ?? false;
  const fetchFn = options.fetchImpl ?? fetch;

  const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`;

  let response: Response;
  try {
    response = await fetchFn(url, {
      method: "GET",
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": GOOGLE_PLACES_FIELD_MASK,
      },
      signal: AbortSignal.timeout(GOOGLE_PLACES_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    const rawMsg =
      error instanceof Error ? error.message : "Network request failed";
    const safeMsg = scrubApiKey(rawMsg, apiKey);
    throw new GooglePlacesUpstreamError(
      `Failed to fetch Google Places reviews: ${safeMsg}`
    );
  }

  if (!response.ok) {
    throw new GooglePlacesUpstreamError(
      `Google Places API returned HTTP ${response.status}.`
    );
  }

  let payload: GooglePlacesResponsePayload;
  try {
    payload = (await response.json()) as GooglePlacesResponsePayload;
  } catch {
    throw new GooglePlacesUpstreamError(
      "Google Places API returned invalid JSON."
    );
  }

  const now = new Date();
  const syncedAt = now.toISOString();
  const placeName = extractPlaceName(payload);
  const rawReviews = Array.isArray(payload.reviews)
    ? (payload.reviews as GooglePlacesReviewPayload[])
    : [];

  if (rawReviews.length === 0) {
    return {
      created: 0,
      updated: 0,
      skipped: 0,
      syncedAt,
      placeName,
      items: [],
    };
  }

  let created = 0;
  let updated = 0;
  let skipped = 0;
  const items: TestimonialDto[] = [];
  let nextSortOrder: number | null = null;

  for (const review of rawReviews) {
    if (!review || typeof review !== "object") {
      skipped += 1;
      continue;
    }

    const originalQuote =
      typeof review.originalText?.text === "string"
        ? review.originalText.text.trim()
        : "";
    const fallbackQuote =
      typeof review.text?.text === "string" ? review.text.text.trim() : "";
    const trimmedQuote = originalQuote || fallbackQuote;
    if (!trimmedQuote) {
      skipped += 1;
      continue;
    }
    const quote = trimmedQuote.slice(0, 2000);

    const rawAuthorName =
      typeof review.authorAttribution?.displayName === "string"
        ? review.authorAttribution.displayName.trim()
        : "";
    const authorName = (rawAuthorName || "Google Reviewer").slice(0, 120);
    const authorAvatarUrl = validateGoogleAvatar(
      review.authorAttribution?.photoUri
    );
    const rating = clampRating(review.rating);
    const externalId = resolveExternalId(review, placeId, authorName, quote);

    const existing = await prisma.testimonial.findUnique({
      where: { externalId },
      select: { id: true },
    });

    if (existing) {
      const updatedRow = await prisma.testimonial.update({
        where: { id: existing.id },
        data: {
          authorName,
          authorAvatarUrl,
          rating,
          quote,
          syncedAt: now,
        },
      });
      updated += 1;
      items.push(toTestimonialDto(updatedRow));
      continue;
    }

    if (nextSortOrder === null) {
      const agg = await prisma.testimonial.aggregate({
        _max: { sortOrder: true },
      });
      nextSortOrder = (agg._max.sortOrder ?? -1) + 1;
    }

    const assignedSortOrder = nextSortOrder;
    try {
      const createdRow = await prisma.testimonial.create({
        data: {
          source: "GOOGLE",
          externalId,
          category: defaultCategory,
          authorName,
          authorRole: null,
          companyName: null,
          authorAvatarUrl,
          rating,
          quote,
          status: autoApprove ? "APPROVED" : "PENDING",
          isFeatured: false,
          sortOrder: assignedSortOrder,
          syncedAt: now,
        },
      });
      nextSortOrder += 1;
      created += 1;
      items.push(toTestimonialDto(createdRow));
    } catch (error) {
      if (isPrismaUniqueError(error)) {
        const updatedRow = await prisma.testimonial.update({
          where: { externalId },
          data: {
            authorName,
            authorAvatarUrl,
            rating,
            quote,
            syncedAt: now,
          },
        });
        updated += 1;
        items.push(toTestimonialDto(updatedRow));
      } else {
        throw error;
      }
    }
  }

  return {
    created,
    updated,
    skipped,
    syncedAt,
    placeName,
    items,
  };
}
