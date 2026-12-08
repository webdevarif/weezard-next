import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetLeadRateLimitForTesting } from "@/lib/leads/rate-limit";

const {
  mockLeadCreate,
  mockSendLeadNotificationEmail,
  mockRevalidateLeadPaths,
} = vi.hoisted(() => ({
  mockLeadCreate: vi.fn(),
  mockSendLeadNotificationEmail: vi.fn(),
  mockRevalidateLeadPaths: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    lead: {
      create: mockLeadCreate,
    },
  },
}));

vi.mock("@/lib/email/lead-notification", () => ({
  sendLeadNotificationEmail: mockSendLeadNotificationEmail,
}));

vi.mock("@/lib/cms/lead-revalidate", () => ({
  revalidateLeadPaths: mockRevalidateLeadPaths,
}));

import { POST } from "./route";

describe("POST /api/leads", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetLeadRateLimitForTesting();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-08T12:00:00.000Z"));
  });

  afterEach(() => {
    resetLeadRateLimitForTesting();
    vi.useRealTimers();
  });

  it("returns 422 on malformed JSON", async () => {
    const res = await POST(
      new NextRequest("http://localhost/api/leads", {
        method: "POST",
        headers: { "x-forwarded-for": "198.51.100.1" },
        body: "{bad-json",
      })
    );

    expect(res.status).toBe(422);
    expect(mockLeadCreate).not.toHaveBeenCalled();
  });

  it("rejects privileged fields (status, notes, notifiedAt) and invalid payloads with 422", async () => {
    const res = await POST(
      new NextRequest("http://localhost/api/leads", {
        method: "POST",
        headers: { "x-forwarded-for": "198.51.100.2" },
        body: JSON.stringify({
          source: "CONTACT_FORM",
          name: "Alex",
          email: "alex@example.com",
          message: "Hi there",
          status: "QUALIFIED",
        }),
      })
    );

    expect(res.status).toBe(422);
    expect(mockLeadCreate).not.toHaveBeenCalled();
  });

  it("silently drops honeypot-filled submissions with 201 { id: null, received: true } and zero side effects", async () => {
    const res = await POST(
      new NextRequest("http://localhost/api/leads", {
        method: "POST",
        headers: { "x-forwarded-for": "198.51.100.3" },
        body: JSON.stringify({
          source: "CONTACT_FORM",
          name: "Spam Bot",
          email: "bot@spam.example",
          message: "Buy links!",
          honeypot: "https://spam.example",
        }),
      })
    );

    expect(res.status).toBe(201);
    await expect(res.json()).resolves.toEqual({ id: null, received: true });
    expect(mockLeadCreate).not.toHaveBeenCalled();
    expect(mockSendLeadNotificationEmail).not.toHaveBeenCalled();
    expect(mockRevalidateLeadPaths).not.toHaveBeenCalled();
  });

  it("persists valid lead with hardcoded NEW status, awaits notification, revalidates, and returns 201", async () => {
    const createdRow = {
      id: "lead_001",
      source: "CONTACT_FORM" as const,
      name: "Sam Taylor",
      email: "sam@example.com",
      phone: null,
      company: "Taylor Studio",
      serviceInterest: "Web Design",
      budgetRange: null,
      preferredContactTime: "Morning",
      message: "Looking for a redesign.",
      status: "NEW" as const,
      notes: null,
      notifiedAt: null,
      createdAt: new Date("2026-12-08T12:00:00.000Z"),
      updatedAt: new Date("2026-12-08T12:00:00.000Z"),
    };
    mockLeadCreate.mockResolvedValueOnce(createdRow);
    mockSendLeadNotificationEmail.mockResolvedValueOnce({
      sent: false,
      reason: "unconfigured",
    });

    const res = await POST(
      new NextRequest("http://localhost/api/leads", {
        method: "POST",
        headers: { "x-forwarded-for": "198.51.100.4" },
        body: JSON.stringify({
          source: "CONTACT_FORM",
          name: "  Sam Taylor  ",
          email: "  SAM@Example.COM ",
          phone: "   ",
          company: "  Taylor Studio  ",
          serviceInterest: "Web Design",
          budgetRange: "",
          preferredContactTime: "Morning",
          message: "  Looking for a redesign. ",
          honeypot: "   ",
        }),
      })
    );

    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json).toEqual({ id: "lead_001", received: true });
    expect(json).not.toHaveProperty("status");
    expect(json).not.toHaveProperty("notes");
    expect(json).not.toHaveProperty("notifiedAt");

    expect(mockLeadCreate).toHaveBeenCalledWith({
      data: {
        source: "CONTACT_FORM",
        name: "Sam Taylor",
        email: "sam@example.com",
        phone: null,
        company: "Taylor Studio",
        serviceInterest: "Web Design",
        budgetRange: null,
        preferredContactTime: "Morning",
        message: "Looking for a redesign.",
        status: "NEW",
        notes: null,
        notifiedAt: null,
      },
    });
    expect(mockSendLeadNotificationEmail).toHaveBeenCalledWith(createdRow);
    expect(mockRevalidateLeadPaths).toHaveBeenCalledTimes(1);
  });

  it("enforces 5/60s per-IP rate limit returning 429 with Retry-After", async () => {
    mockLeadCreate.mockResolvedValue({
      id: "lead_ok",
      source: "BLOG_SIDEBAR",
      name: "Visitor",
      email: "visitor@example.com",
      phone: null,
      company: null,
      serviceInterest: null,
      budgetRange: null,
      preferredContactTime: null,
      message: "Hello",
      status: "NEW",
      notes: null,
      notifiedAt: null,
      createdAt: new Date("2026-12-08T12:00:00.000Z"),
      updatedAt: new Date("2026-12-08T12:00:00.000Z"),
    });
    mockSendLeadNotificationEmail.mockResolvedValue({
      sent: true,
      emailId: "e-1",
    });

    for (let i = 0; i < 5; i++) {
      const okRes = await POST(
        new NextRequest("http://localhost/api/leads", {
          method: "POST",
          headers: { "x-forwarded-for": "203.0.113.77" },
          body: JSON.stringify({
            source: "BLOG_SIDEBAR",
            name: "Visitor",
            email: "visitor@example.com",
            message: "Hello",
          }),
        })
      );
      expect(okRes.status).toBe(201);
    }

    const limitedRes = await POST(
      new NextRequest("http://localhost/api/leads", {
        method: "POST",
        headers: { "x-forwarded-for": "203.0.113.77" },
        body: JSON.stringify({
          source: "BLOG_SIDEBAR",
          name: "Visitor",
          email: "visitor@example.com",
          message: "Hello",
        }),
      })
    );

    expect(limitedRes.status).toBe(429);
    expect(limitedRes.headers.get("Retry-After")).toBe("60");
    expect(mockLeadCreate).toHaveBeenCalledTimes(5);
  });
});
