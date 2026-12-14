import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MediaRateLimitError } from "./errors";
import { enforceMediaUploadRateLimit } from "./rate-limit";

describe("enforceMediaUploadRateLimit", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-08T00:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("allows 20 requests per 60s and throws 429 with Retry-After on the 21st (AC-5)", () => {
    const req = new Request("http://localhost/api/admin/media/upload", {
      headers: { "x-forwarded-for": "203.0.113.10" },
    });

    for (let i = 0; i < 20; i++) {
      expect(() => enforceMediaUploadRateLimit("admin-rate-test", req)).not.toThrow();
    }

    try {
      enforceMediaUploadRateLimit("admin-rate-test", req);
      expect.unreachable("Expected MediaRateLimitError");
    } catch (error) {
      expect(error).toBeInstanceOf(MediaRateLimitError);
      const rateError = error as MediaRateLimitError;
      expect(rateError.status).toBe(429);
      expect(rateError.headers?.["Retry-After"]).toBe("60");
    }

    vi.advanceTimersByTime(60_001);
    expect(() => enforceMediaUploadRateLimit("admin-rate-test", req)).not.toThrow();
  });
});
