/**
 * @fileoverview Typed error classes for server media operations so Route Handlers
 * can map failures to consistent HTTP status codes and JSON payloads.
 */

import { NextResponse } from "next/server";

export interface MediaUsageBreakdown {
  services: number;
  blogPosts: number;
  portfolioItems: number;
  portfolioGallery: number;
  siteChromeHeaderLogos: number;
}

export class MediaError extends Error {
  readonly status: number;
  readonly headers?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    headers?: Record<string, string>
  ) {
    super(message);
    this.name = new.target.name;
    this.status = status;
    this.headers = headers;
  }
}

export class MediaConfigError extends MediaError {
  constructor(
    message = "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
  ) {
    super(message, 503);
  }
}

export class MediaValidationError extends MediaError {
  constructor(message: string) {
    super(message, 422);
  }
}

export class MediaPayloadTooLargeError extends MediaError {
  constructor(message = "File exceeds the 10 MB maximum upload size.") {
    super(message, 413);
  }
}

export class MediaRateLimitError extends MediaError {
  readonly retryAfter: number;

  constructor(retryAfter: number) {
    super("Upload rate limit exceeded. Please try again shortly.", 429, {
      "Retry-After": String(retryAfter),
    });
    this.retryAfter = retryAfter;
  }
}

export class MediaFetchError extends MediaError {
  constructor(message: string) {
    super(message, 502);
  }
}

export class MediaNotFoundError extends MediaError {
  constructor(message = "Media asset not found.") {
    super(message, 404);
  }
}

export class MediaConflictError extends MediaError {
  readonly usedIn: MediaUsageBreakdown;

  constructor(
    usedIn: MediaUsageBreakdown,
    message = "Cannot delete media asset because it is currently in use."
  ) {
    super(message, 409);
    this.usedIn = usedIn;
  }
}

/**
 * Converts a `MediaError` into a standardized JSON `NextResponse`.
 */
export function mediaErrorResponse(error: MediaError): NextResponse {
  if (error instanceof MediaConflictError) {
    return NextResponse.json(
      { error: error.message, usedIn: error.usedIn },
      { status: error.status, headers: error.headers }
    );
  }

  return NextResponse.json(
    { error: error.message },
    { status: error.status, headers: error.headers }
  );
}
