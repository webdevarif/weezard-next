/**
 * @fileoverview Shared `ingestImageBuffer()` pipeline used by both local file upload
 * and remote URL import. Validates magic bytes, sanitizes SVGs, uploads to Cloudinary,
 * writes the `MediaAsset` record to PostgreSQL, and rolls back Cloudinary on DB failure.
 */

import { prisma } from "@/lib/db/prisma";
import type { MediaFolder } from "@/lib/validation/media";
import {
  destroyCloudinaryAsset,
  getConfiguredCloudinary,
  uploadImageToCloudinary,
} from "./cloudinary";
import { inspectAndPrepareImage } from "./inspect";
import { buildPublicId, sanitizeFilename } from "./public-id";

export interface IngestImageInput {
  buffer: Buffer;
  rawFilename?: string | null;
  fallbackBaseName: string;
  folder: MediaFolder;
  altText?: string | null;
  uploadedById: string;
}

/**
 * Validates, uploads, and persists an image buffer as a `MediaAsset`.
 */
export async function ingestImageBuffer(input: IngestImageInput) {
  // Fail fast with 503 before doing any work if Cloudinary credentials are absent
  getConfiguredCloudinary();

  const { mimeType, buffer: preparedBuffer } = inspectAndPrepareImage(
    input.buffer
  );
  const filename = sanitizeFilename(
    input.rawFilename,
    mimeType,
    input.fallbackBaseName
  );
  const publicId = buildPublicId(input.folder, filename);

  const uploaded = await uploadImageToCloudinary({
    buffer: preparedBuffer,
    publicId,
    mimeType,
  });

  try {
    const asset = await prisma.mediaAsset.create({
      data: {
        publicId: uploaded.publicId,
        url: uploaded.url,
        secureUrl: uploaded.secureUrl,
        filename,
        mimeType,
        bytes: uploaded.bytes,
        width: uploaded.width,
        height: uploaded.height,
        altText: input.altText ?? null,
        folder: input.folder,
        uploadedById: input.uploadedById,
      },
    });

    return asset;
  } catch (dbError) {
    // Best effort Cloudinary rollback if PostgreSQL insert fails
    try {
      await destroyCloudinaryAsset(uploaded.publicId);
    } catch (rollbackError) {
      console.error(
        `[media] Failed to rollback Cloudinary asset "${uploaded.publicId}":`,
        rollbackError
      );
    }
    throw dbError;
  }
}
