/**
 * @fileoverview Unique Cloudinary `publicId` generation and safe filename helpers.
 */

import { randomBytes } from "node:crypto";
import path from "node:path";
import type { MediaFolder } from "@/lib/validation/media";
import type { SupportedImageMime } from "./inspect";

const MIME_EXTENSION_MAP: Record<SupportedImageMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
};

/**
 * Normalizes a filename stem to an ASCII slug (max 48 chars, fallback `"asset"`).
 */
export function slugifyFilenameStem(filename: string): string {
  const baseName = path.posix.basename(filename.replace(/\\/g, "/"));
  const parsed = path.posix.parse(baseName);
  const rawStem = parsed.name || baseName;

  const slug = rawStem
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");

  return slug || "asset";
}

/**
 * Builds a collision free Cloudinary `publicId`: `weezard/<folder>/<slug>-<shortId>`.
 */
export function buildPublicId(folder: MediaFolder, filename: string): string {
  const stem = slugifyFilenameStem(filename);
  const shortId = randomBytes(4).toString("hex");
  return `weezard/${folder}/${stem}-${shortId}`;
}

/**
 * Sanitizes an incoming filename and guarantees a matching image extension.
 */
export function sanitizeFilename(
  rawFilename: string | null | undefined,
  mimeType: SupportedImageMime,
  fallbackBase = "upload"
): string {
  const ext = MIME_EXTENSION_MAP[mimeType];
  const candidate = rawFilename
    ? path.posix.basename(rawFilename.replace(/\\/g, "/")).trim()
    : "";

  if (!candidate) {
    return `${fallbackBase}.${ext}`;
  }

  const parsed = path.posix.parse(candidate);
  const cleanStem = (parsed.name || fallbackBase)
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return `${cleanStem || fallbackBase}.${ext}`;
}
