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
  const resolvedAlt = alt ?? asset.altText ?? asset.filename ?? "";
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();

  const isSvg =
    asset.mimeType === "image/svg+xml" ||
    asset.secureUrl.toLowerCase().endsWith(".svg");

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
    isCloudinaryHost(asset.secureUrl) || isCloudinaryHost(asset.url);

  if (!isSvg && Boolean(cloudName) && isCloudinaryUrl) {
    const cldSrc = asset.publicId || asset.secureUrl;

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
        src={asset.secureUrl}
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

  const isLocalAsset = asset.secureUrl.startsWith("/");

  if (fill) {
    return (
      <Image
        src={asset.secureUrl}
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
      src={asset.secureUrl}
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
