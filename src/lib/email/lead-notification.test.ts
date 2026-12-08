import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockEmailsSend, mockResendCtor, mockLeadUpdate } = vi.hoisted(() => {
  const emailsSend = vi.fn();
  const resendCtor = vi.fn().mockImplementation(function MockResend() {
    return {
      emails: {
        send: emailsSend,
      },
    };
  });
  return {
    mockEmailsSend: emailsSend,
    mockResendCtor: resendCtor,
    mockLeadUpdate: vi.fn(),
  };
});

vi.mock("resend", () => ({
  Resend: mockResendCtor,
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    lead: {
      update: mockLeadUpdate,
    },
  },
}));

import { escapeHtml, sendLeadNotificationEmail } from "./lead-notification";

const SAMPLE_LEAD = {
  id: "lead_123",
  source: "CONTACT_FORM" as const,
  name: "Alice <script>alert(1)</script>\r\nBcc: evil@x.com",
  email: "alice@example.com",
  phone: "+1 555-0100",
  company: "Acme & Co",
  serviceInterest: "Web Design",
  budgetRange: "$5k-$10k",
  preferredContactTime: "Morning",
  message: 'Hello "Team"!\nLine 2 with <b>html</b>.',
  createdAt: new Date("2026-12-08T12:00:00.000Z"),
};

describe("sendLeadNotificationEmail", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("escapes HTML special characters", () => {
    expect(escapeHtml(`<script>"a" & 'b'</script>`)).toBe(
      "&lt;script&gt;&quot;a&quot; &amp; &#39;b&#39;&lt;/script&gt;"
    );
  });

  it("logs a warning without secrets and skips sending when Resend env is unconfigured", async () => {
    delete process.env.RESEND_API_KEY;
    process.env.RESEND_FROM_EMAIL = "Weezard <noreply@weezard.co>";
    process.env.LEAD_NOTIFICATION_EMAIL = "team@weezard.co";

    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const result = await sendLeadNotificationEmail(SAMPLE_LEAD);

    expect(result).toEqual({ sent: false, reason: "unconfigured" });
    expect(mockResendCtor).not.toHaveBeenCalled();
    expect(mockEmailsSend).not.toHaveBeenCalled();
    expect(mockLeadUpdate).not.toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy.mock.calls[0]?.[0]).toContain("RESEND_API_KEY");
  });

  it("sends escaped HTML + text email with idempotencyKey and updates notifiedAt on success", async () => {
    process.env.RESEND_API_KEY = "re_test_secret_value";
    process.env.RESEND_FROM_EMAIL = "Weezard <noreply@weezard.co>";
    process.env.LEAD_NOTIFICATION_EMAIL = "team@weezard.co";
    process.env.NEXT_PUBLIC_SITE_URL = "https://weezard.co/en";

    mockEmailsSend.mockResolvedValueOnce({
      data: { id: "email_999" },
      error: null,
    });
    mockLeadUpdate.mockResolvedValueOnce({ id: "lead_123" });

    const result = await sendLeadNotificationEmail(SAMPLE_LEAD);

    expect(result).toEqual({ sent: true, emailId: "email_999" });
    expect(mockResendCtor).toHaveBeenCalledWith("re_test_secret_value");
    expect(mockEmailsSend).toHaveBeenCalledTimes(1);

    const [payload, options] = mockEmailsSend.mock.calls[0];
    expect(options).toEqual({ idempotencyKey: "lead-notification/lead_123" });
    expect(payload.from).toBe("Weezard <noreply@weezard.co>");
    expect(payload.to).toEqual(["team@weezard.co"]);
    expect(payload.replyTo).toBe("alice@example.com");
    expect(payload.subject).not.toMatch(/[\r\n]/);
    expect(payload.subject).toContain("[Weezard Lead] Contact Form");
    expect(payload.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(payload.html).toContain("Acme &amp; Co");
    expect(payload.html).toContain("&lt;b&gt;html&lt;/b&gt;");
    expect(payload.html).toContain("https://weezard.co/admin/leads/lead_123");
    expect(payload.text).toContain("Admin Link: https://weezard.co/admin/leads/lead_123");

    expect(mockLeadUpdate).toHaveBeenCalledWith({
      where: { id: "lead_123" },
      data: { notifiedAt: expect.any(Date) },
    });
  });

  it("scrubs RESEND_API_KEY from logs and skips notifiedAt when Resend returns { error }", async () => {
    process.env.RESEND_API_KEY = "re_super_secret_key";
    process.env.RESEND_FROM_EMAIL = "noreply@weezard.co";
    process.env.LEAD_NOTIFICATION_EMAIL = "team@weezard.co";

    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockEmailsSend.mockResolvedValueOnce({
      data: null,
      error: { message: "Auth failed for key re_super_secret_key" },
    });

    const result = await sendLeadNotificationEmail(SAMPLE_LEAD);

    expect(result).toEqual({ sent: false, reason: "error" });
    expect(mockLeadUpdate).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalledTimes(1);
    const logged = String(errorSpy.mock.calls[0]?.[0]);
    expect(logged).not.toContain("re_super_secret_key");
    expect(logged).toContain("[REDACTED]");
  });

  it("never throws if Resend throws or prisma.lead.update fails with P2025", async () => {
    process.env.RESEND_API_KEY = "re_secret_throw";
    process.env.RESEND_FROM_EMAIL = "noreply@weezard.co";
    process.env.LEAD_NOTIFICATION_EMAIL = "team@weezard.co";

    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    mockEmailsSend.mockRejectedValueOnce(
      new Error("Network crash using re_secret_throw")
    );
    const throwRes = await sendLeadNotificationEmail(SAMPLE_LEAD);
    expect(throwRes).toEqual({ sent: false, reason: "error" });
    expect(String(errorSpy.mock.calls[0]?.[0])).not.toContain(
      "re_secret_throw"
    );

    mockEmailsSend.mockResolvedValueOnce({
      data: { id: "email_ok" },
      error: null,
    });
    mockLeadUpdate.mockRejectedValueOnce({ code: "P2025", message: "Missing" });

    const dbFailRes = await sendLeadNotificationEmail(SAMPLE_LEAD);
    expect(dbFailRes).toEqual({ sent: true, emailId: "email_ok" });
    expect(errorSpy).toHaveBeenCalledTimes(2);
  });
});
