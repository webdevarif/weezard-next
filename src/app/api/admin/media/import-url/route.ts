/**
 * @fileoverview `POST /api/admin/media/import-url` — SSRF guarded remote `https://` image import
 * sharing the `ingestImageBuffer()` validation and Cloudinary upload pipeline.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { getConfiguredCloudinary } from "@/lib/media/cloudinary";
import { MediaError, mediaErrorResponse } from "@/lib/media/errors";
import { ingestImageBuffer } from "@/lib/media/ingest";
import { enforceMediaUploadRateLimit } from "@/lib/media/rate-limit";
import { fetchSafeRemoteImage } from "@/lib/media/ssrf";
import { formatZodError, mediaImportUrlSchema } from "@/lib/validation/media";

export async function POST(request: NextRequest) {
  let session;
  try {
    session = await requireAdminApi();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) {
      return unauthorizedAdminResponse(error.message);
    }
    throw error;
  }

  try {
    enforceMediaUploadRateLimit(session.user.id, request);
    getConfiguredCloudinary();

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 422 }
      );
    }

    const parsed = mediaImportUrlSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: formatZodError(parsed.error) },
        { status: 422 }
      );
    }

    const { buffer, filenameHint } = await fetchSafeRemoteImage(parsed.data.url);

    const item = await ingestImageBuffer({
      buffer,
      rawFilename: filenameHint,
      fallbackBaseName: "imported-image",
      folder: parsed.data.folder,
      altText: parsed.data.altText ?? null,
      uploadedById: session.user.id,
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    if (error instanceof MediaError) {
      return mediaErrorResponse(error);
    }
    console.error("[api/admin/media/import-url] Unexpected error:", error);
    return NextResponse.json(
      { error: "Failed to import remote image." },
      { status: 500 }
    );
  }
}
