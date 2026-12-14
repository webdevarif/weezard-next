import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  LEAD_RATE_LIMIT_MAX_REQUESTS,
  LEAD_RATE_LIMIT_WINDOW_MS,
  LeadRateLimitError,
  enforceLeadSubmissionRateLimit,
  getLeadRateLimitTrackedIpCountForTesting,
  resetLeadRateLimitForTesting,
} from "./rate-limit";

describe("enforceLeadSubmissionRateLimit", () => {
  beforeEach(() => {
    resetLeadRateLimitForTesting();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-08T00:00:00.000Z"));
  });

  afterEach(() => {
    resetLeadRateLimitForTesting();
    vi.useRealTimers();
  });

  it("allows 5 requests per 60s per IP and throws 429 with Retry-After on the 6th", () => {
    const req = new Request("http://localhost/api/leads", {
      method: "POST",
      headers: { "x-forwarded-for": "198.51.100.42, 10.0.0.1" },
    });

    for (let i = 0; i < LEAD_RATE_LIMIT_MAX_REQUESTS; i++) {
      expect(() => enforceLeadSubmissionRateLimit(req)).not.toThrow();
    }

    try {
      enforceLeadSubmissionRateLimit(req);
      expect.unreachable("Expected LeadRateLimitError");
    } catch (error) {
      expect(error).toBeInstanceOf(LeadRateLimitError);
      const rateError = error as LeadRateLimitError;
      expect(rateError.status).toBe(429);
      expect(rateError.retryAfter).toBe(60);
      expect(rateError.headers["Retry-After"]).toBe("60");
    }

    // Separate IP is unaffected.
    const otherIpReq = new Request("http://localhost/api/leads", {
      method: "POST",
      headers: { "x-real-ip": "198.51.100.99" },
    });
    expect(() => enforceLeadSubmissionRateLimit(otherIpReq)).not.toThrow();

    // Window resets after 60s.
    vi.advanceTimersByTime(LEAD_RATE_LIMIT_WINDOW_MS + 1);
    expect(() => enforceLeadSubmissionRateLimit(req)).not.toThrow();
  });

  it("prunes stale entries once tracked IP count exceeds 1000", () => {
    for (let i = 0; i < 1005; i++) {
      const req = new Request("http://localhost/api/leads", {
        headers: { "x-forwarded-for": `10.0.${Math.floor(i / 255)}.${i % 255}` },
      });
      enforceLeadSubmissionRateLimit(req);
    }

    vi.advanceTimersByTime(LEAD_RATE_LIMIT_WINDOW_MS + 1);

    const triggerPruneReq = new Request("http://localhost/api/leads", {
      headers: { "x-forwarded-for": "203.0.113.5" },
    });
    expect(() => enforceLeadSubmissionRateLimit(triggerPruneReq)).not.toThrow();
    expect(getLeadRateLimitTrackedIpCountForTesting()).toBe(1);
  });

  it("caps tracked IPs at 1000 via LRU eviction under a 1200-IP active flood within 60s", () => {
    for (let i = 0; i < 1200; i++) {
      const req = new Request("http://localhost/api/leads", {
        headers: { "x-forwarded-for": `172.16.${Math.floor(i / 255)}.${i % 255}` },
      });
      expect(() => enforceLeadSubmissionRateLimit(req)).not.toThrow();
      expect(getLeadRateLimitTrackedIpCountForTesting()).toBeLessThanOrEqual(
        1000
      );
    }

    expect(getLeadRateLimitTrackedIpCountForTesting()).toBe(1000);

    // Recent active IP (#1199) retains its recorded count and is rate-limited on its 6th request.
    const recentReq = new Request("http://localhost/api/leads", {
      headers: {
        "x-forwarded-for": `172.16.${Math.floor(1199 / 255)}.${1199 % 255}`,
      },
    });
    for (let j = 0; j < LEAD_RATE_LIMIT_MAX_REQUESTS - 1; j++) {
      expect(() => enforceLeadSubmissionRateLimit(recentReq)).not.toThrow();
    }
    expect(() => enforceLeadSubmissionRateLimit(recentReq)).toThrow(
      LeadRateLimitError
    );

    // Oldest IP (#0) was evicted to preserve the 1000-entry bound and starts fresh.
    const evictedReq = new Request("http://localhost/api/leads", {
      headers: { "x-forwarded-for": "172.16.0.0" },
    });
    for (let j = 0; j < LEAD_RATE_LIMIT_MAX_REQUESTS; j++) {
      expect(() => enforceLeadSubmissionRateLimit(evictedReq)).not.toThrow();
    }
    expect(() => enforceLeadSubmissionRateLimit(evictedReq)).toThrow(
      LeadRateLimitError
    );
    expect(getLeadRateLimitTrackedIpCountForTesting()).toBe(1000);
  });
});
