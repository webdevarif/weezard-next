/**
 * @fileoverview `POST /api/admin/testimonials/sync-google` — rate-limited on-demand Google Places API (New v1) reviews sync.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import {
  GooglePlacesNotConfiguredError,
  GooglePlacesUpstreamError,
  GoogleSyncRateLimitError,
  enforceGoogleSyncRateLimit,
  syncGoogleReviews,
} from "@/lib/cms/google-places";
import { revalidatePublicTestimonialPaths } from "@/lib/cms/testimonial-revalidate";
import { isGooglePlacesConfigured } from "@/lib/validation/env";
import {
  formatTestimonialZodError,
  googleSyncRequestSchema,
} from "@/lib/validation/testimonials";

export async function POST(request: NextRequest) {
  let session: Awaited<ReturnType<typeof requireAdminApi>>;
  try {
    session = await requireAdminApi();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) {
      return unauthorizedAdminResponse(error.message);
    }
    throw error;
  }

  try {
    enforceGoogleSyncRateLimit(session.user.id, request);
  } catch (error) {
    if (error instanceof GoogleSyncRateLimitError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status, headers: error.headers }
      );
    }
    throw error;
  }

  if (!isGooglePlacesConfigured()) {
    return NextResponse.json(
      {
        error:
          "Google Places API is not configured. Set GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID.",
        code: "GOOGLE_PLACES_NOT_CONFIGURED",
        configured: false,
      },
      { status: 503 }
    );
  }

  let body: unknown = {};
  try {
    const rawText = await request.text();
    if (rawText.trim().length > 0) {
      body = JSON.parse(rawText);
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 422 }
    );
  }

  const parsed = googleSyncRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatTestimonialZodError(parsed.error) },
      { status: 422 }
    );
  }

  try {
    const result = await syncGoogleReviews({
      defaultCategory: parsed.data.defaultCategory,
      autoApprove: parsed.data.autoApprove,
    });

    revalidatePublicTestimonialPaths();

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof GooglePlacesNotConfiguredError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
          configured: false,
        },
        { status: 503 }
      );
    }
    if (error instanceof GooglePlacesUpstreamError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }
    throw error;
  }
}
