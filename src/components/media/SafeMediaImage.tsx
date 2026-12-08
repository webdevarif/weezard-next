"use client";

/**
 * @fileoverview Shared safe image renderer for `MediaAsset` records.
 * Uses `next-cloudinary` `CldImage` (`f_auto`, `q_auto`) for `res.cloudinary.com` raster URLs
 * when `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is configured, and falls back cleanly to
 * `next/image` or `<img>` for `/seed-assets/...`, SVG assets, or unconfigured environments.
 */

import Image from "next/image";
import { CldImage } from "next-cloudinary";

export interface SafeMediaAsset {
  secureUrl: string;
  url?: string | null;
  publicId?: string | null;
  mimeType?: string | null;
  width?: number | null;
  height?: number | null;
  altText?: string | null;
  filename?: string | null;
}

export interface SafeMediaImageProps {
  asset: SafeMediaAsset;
  alt?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  className?: string;
  priority?: boolean;
}

const DEFAULT_FALLBACK_WIDTH = 1200;
const DEFAULT_FALLBACK_HEIGHT = 800;

/**
 * Allows only root-relative paths (/... excluding // and /\) or http(s):// URLs.
 * Rejects #anchors, javascript:, vbscript:, data:, and malformed strings that would throw in next/image.
 */
function isSafeAssetSrc(candidate?: string | null): candidate is string {
  if (!candidate) return false;
  const trimmed = candidate.trim();
  if (!trimmed || trimmed.startsWith("#")) return false;
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//") && !trimmed.startsWith("/\\");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export default function SafeMediaImage({
  asset,
  alt,
  fill = false,
  width,
  height,
  sizes,
  className,
  priority = false,
}: SafeMediaImageProps) {
  const resolvedSrc = asset?.secureUrl?.trim() ?? "";
  if (!isSafeAssetSrc(resolvedSrc)) {
    return null;
  }

  const resolvedAlt = alt ?? asset.altText ?? asset.filename ?? "";
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();

  const isSvg =
    asset.mimeType === "image/svg+xml" ||
    resolvedSrc.toLowerCase().endsWith(".svg");

  const isCloudinaryHost = (candidate?: string | null): boolean => {
    if (!candidate) return false;
    try {
      const parsed = new URL(candidate);
      return (
        parsed.protocol === "https:" &&
        parsed.hostname === "res.cloudinary.com"
      );
    } catch {
      return false;
    }
  };

  const isCloudinaryUrl =
    isCloudinaryHost(resolvedSrc) || isCloudinaryHost(asset.url);

  if (!isSvg && Boolean(cloudName) && isCloudinaryUrl) {
    const cldSrc = asset.publicId || resolvedSrc;

    if (fill) {
      return (
        <CldImage
          src={cldSrc}
          alt={resolvedAlt}
          fill
          sizes={sizes ?? "100vw"}
          format="auto"
          quality="auto"
          className={className}
          priority={priority}
        />
      );
    }

    return (
      <CldImage
        src={cldSrc}
        alt={resolvedAlt}
        width={width ?? asset.width ?? DEFAULT_FALLBACK_WIDTH}
        height={height ?? asset.height ?? DEFAULT_FALLBACK_HEIGHT}
        sizes={sizes}
        format="auto"
        quality="auto"
        className={className}
        priority={priority}
      />
    );
  }

  if (isSvg) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={resolvedSrc}
        alt={resolvedAlt}
        width={fill ? undefined : (width ?? asset.width ?? undefined)}
        height={fill ? undefined : (height ?? asset.height ?? undefined)}
        loading={priority ? "eager" : "lazy"}
        className={
          fill
            ? `h-full w-full object-contain ${className ?? ""}`.trim()
            : className
        }
      />
    );
  }

  const isLocalAsset = resolvedSrc.startsWith("/");

  if (fill) {
    return (
      <Image
        src={resolvedSrc}
        alt={resolvedAlt}
        fill
        sizes={sizes ?? "100vw"}
        className={className}
        priority={priority}
        unoptimized={!isLocalAsset && !isCloudinaryUrl}
      />
    );
  }

  return (
    <Image
      src={resolvedSrc}
      alt={resolvedAlt}
      width={width ?? asset.width ?? DEFAULT_FALLBACK_WIDTH}
      height={height ?? asset.height ?? DEFAULT_FALLBACK_HEIGHT}
      sizes={sizes}
      className={className}
      priority={priority}
      unoptimized={!isLocalAsset && !isCloudinaryUrl}
    />
  );
}
