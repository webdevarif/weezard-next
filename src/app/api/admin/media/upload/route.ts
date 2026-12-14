/**
 * @fileoverview `POST /api/admin/media/upload` — server proxied multipart image upload
 * with magic byte verification, SVG sanitization, rate limiting, and Cloudinary rollback.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { getConfiguredCloudinary } from "@/lib/media/cloudinary";
import {
  MediaError,
  MediaPayloadTooLargeError,
  mediaErrorResponse,
} from "@/lib/media/errors";
import { ingestImageBuffer } from "@/lib/media/ingest";
import { MAX_MEDIA_BYTES } from "@/lib/media/inspect";
import { enforceMediaUploadRateLimit } from "@/lib/media/rate-limit";
import {
  formatZodError,
  mediaUploadMetadataSchema,
} from "@/lib/validation/media";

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

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { error: "Expected multipart/form-data request body." },
        { status: 422 }
      );
    }

    const fileEntry = formData.get("file");
    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        { error: "A file field is required." },
        { status: 422 }
      );
    }

    if (fileEntry.size > MAX_MEDIA_BYTES) {
      throw new MediaPayloadTooLargeError();
    }

    const rawFolder = formData.get("folder");
    const rawAltText = formData.get("altText");

    const parsedMeta = mediaUploadMetadataSchema.safeParse({
      folder: typeof rawFolder === "string" && rawFolder ? rawFolder : undefined,
      altText: typeof rawAltText === "string" ? rawAltText : undefined,
    });

    if (!parsedMeta.success) {
      return NextResponse.json(
        { error: formatZodError(parsedMeta.error) },
        { status: 422 }
      );
    }

    const buffer = Buffer.from(await fileEntry.arrayBuffer());
    const item = await ingestImageBuffer({
      buffer,
      rawFilename: fileEntry.name,
      fallbackBaseName: "upload",
      folder: parsedMeta.data.folder,
      altText: parsedMeta.data.altText ?? null,
      uploadedById: session.user.id,
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    if (error instanceof MediaError) {
      return mediaErrorResponse(error);
    }
    console.error("[api/admin/media/upload] Unexpected error:", error);
    return NextResponse.json(
      { error: "Failed to upload media asset." },
      { status: 500 }
    );
  }
}
