/**
 * @fileoverview Lazy Cloudinary Node SDK v2 configuration, upload, and delete helpers.
 * Throws `MediaConfigError` (`503`) when credentials are missing so non upload routes
 * (`GET /api/admin/media`, static builds) continue working cleanly.
 */

import { v2 as cloudinary } from "cloudinary";
import { MediaConfigError, MediaError } from "./errors";
import type { SupportedImageMime } from "./inspect";

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

export interface CloudinaryUploadResult {
  publicId: string;
  url: string;
  secureUrl: string;
  bytes: number;
  width: number | null;
  height: number | null;
}

/**
 * Reads Cloudinary credentials lazily from `process.env` and configures the SDK.
 * Supports both `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` and
 * `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` / `NEXT_PUBLIC_CLOUDINARY_API_KEY`.
 */
export function getConfiguredCloudinary() {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey =
    process.env.CLOUDINARY_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new MediaConfigError();
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
}

/**
 * Uploads a validated image buffer to Cloudinary under a unique `publicId`.
 */
export async function uploadImageToCloudinary(params: {
  buffer: Buffer;
  publicId: string;
  mimeType: SupportedImageMime;
}): Promise<CloudinaryUploadResult> {
  const sdk = getConfiguredCloudinary();

  return new Promise<CloudinaryUploadResult>((resolve, reject) => {
    const stream = sdk.uploader.upload_stream(
      {
        public_id: params.publicId,
        resource_type: "image",
        overwrite: false,
      },
      (error, result) => {
        if (error || !result) {
          reject(
            new MediaError(
              error?.message || "Cloudinary upload failed.",
              502
            )
          );
          return;
        }

        resolve({
          publicId: result.public_id,
          url: result.url,
          secureUrl: result.secure_url,
          bytes: result.bytes ?? params.buffer.byteLength,
          width: typeof result.width === "number" ? result.width : null,
          height: typeof result.height === "number" ? result.height : null,
        });
      }
    );

    stream.end(params.buffer);
  });
}

/**
 * Destroys an asset in Cloudinary. Treats `"not found"` as clean.
 */
export async function destroyCloudinaryAsset(publicId: string): Promise<void> {
  const sdk = getConfiguredCloudinary();
  const response = await sdk.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  });

  const outcome = response?.result;
  if (outcome !== "ok" && outcome !== "not found") {
    throw new MediaError(
      `Failed to delete asset "${publicId}" from Cloudinary (${String(outcome)}).`,
      502
    );
  }
}
