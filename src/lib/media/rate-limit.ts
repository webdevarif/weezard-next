/**
 * @fileoverview In memory sliding window rate limiter for admin media upload and URL import routes.
 * Enforces 20 requests per 60 seconds keyed by `${userId}:${ip}`.
 */

import { MediaRateLimitError } from "./errors";

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 20;

const requestLog = new Map<string, number[]>();

/**
 * Extracts a best effort client IP from request headers.
 */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

/**
 * Records a request for `${userId}:${ip}` and throws `MediaRateLimitError` (`429`) when exceeded.
 */
export function enforceMediaUploadRateLimit(
  userId: string,
  request: Request
): void {
  const ip = getClientIp(request);
  const key = `${userId}:${ip}`;
  const now = Date.now();
  const windowStart = now - WINDOW_MS;

  const recent = (requestLog.get(key) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = recent[0] ?? now;
    const retryAfter = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000));
    requestLog.set(key, recent);
    throw new MediaRateLimitError(retryAfter);
  }

  recent.push(now);
  requestLog.set(key, recent);
}
