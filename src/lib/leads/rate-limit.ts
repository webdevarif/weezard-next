/**
 * @fileoverview Bounded in-memory per-IP sliding window rate limiter for public `POST /api/leads`.
 * Enforces 5 requests per 60 seconds keyed by client IP.
 */

import { getClientIp } from "@/lib/media/rate-limit";

export const LEAD_RATE_LIMIT_WINDOW_MS = 60_000;
export const LEAD_RATE_LIMIT_MAX_REQUESTS = 5;
const MAX_TRACKED_IPS = 1000;

const requestLog = new Map<string, number[]>();

/**
 * Typed error thrown when a client IP exceeds the public lead submission rate limit.
 */
export class LeadRateLimitError extends Error {
  readonly status = 429;
  readonly retryAfter: number;
  readonly headers: Record<string, string>;

  constructor(retryAfter: number) {
    super(
      "Too many inquiries submitted. Please wait a moment before trying again."
    );
    this.name = "LeadRateLimitError";
    this.retryAfter = retryAfter;
    this.headers = {
      "Retry-After": String(retryAfter),
    };
  }
}

/**
 * Prunes expired timestamps and empty entries, then evicts oldest entries in Map insertion
 * order if active IPs still exceed `MAX_TRACKED_IPS`, so memory stays strictly bounded.
 */
function pruneStaleEntries(windowStart: number): void {
  for (const [key, timestamps] of requestLog.entries()) {
    const active = timestamps.filter((ts) => ts > windowStart);
    if (active.length === 0) {
      requestLog.delete(key);
    } else {
      requestLog.set(key, active);
    }
  }

  for (const key of requestLog.keys()) {
    if (requestLog.size <= MAX_TRACKED_IPS) {
      break;
    }
    requestLog.delete(key);
  }
}

/**
 * Records a submission attempt for the request IP and throws `LeadRateLimitError` (`429`) when exceeded.
 */
export function enforceLeadSubmissionRateLimit(request: Request): void {
  const ip = getClientIp(request);
  const now = Date.now();
  const windowStart = now - LEAD_RATE_LIMIT_WINDOW_MS;

  const recent = (requestLog.get(ip) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= LEAD_RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfter = Math.max(
      1,
      Math.ceil((oldest + LEAD_RATE_LIMIT_WINDOW_MS - now) / 1000)
    );
    requestLog.delete(ip);
    requestLog.set(ip, recent);
    throw new LeadRateLimitError(retryAfter);
  }

  recent.push(now);
  requestLog.delete(ip);
  requestLog.set(ip, recent);

  if (requestLog.size > MAX_TRACKED_IPS) {
    pruneStaleEntries(windowStart);
  }
}

/**
 * Returns current tracked IP map size (intended for unit tests).
 */
export function getLeadRateLimitTrackedIpCountForTesting(): number {
  return requestLog.size;
}

/**
 * Clears the in-memory lead rate limit state (intended for unit/route tests).
 */
export function resetLeadRateLimitForTesting(): void {
  requestLog.clear();
}
