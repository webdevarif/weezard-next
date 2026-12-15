import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { mockBetterAuth, mockPrismaAdapter, mockNextCookies, mockSendEmail } =
  vi.hoisted(() => ({
    mockBetterAuth: vi.fn((config) => ({ config })),
    mockPrismaAdapter: vi.fn(() => "mock-adapter"),
    mockNextCookies: vi.fn(() => "mock-next-cookies"),
    mockSendEmail: vi.fn(),
  }));

vi.mock("better-auth", () => ({
  betterAuth: mockBetterAuth,
}));

vi.mock("better-auth/adapters/prisma", () => ({
  prismaAdapter: mockPrismaAdapter,
}));

vi.mock("better-auth/next-js", () => ({
  nextCookies: mockNextCookies,
}));

vi.mock("resend", () => ({
  Resend: class {
    emails = {
      send: mockSendEmail,
    };
  },
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {},
}));

import { getAuth } from "./auth";

describe("getAuth & sendResetPassword (AC-1, AC-4, AC-5)", () => {
  const originalEnv = { ...process.env };
  const globalForAuth = globalThis as unknown as {
    betterAuthInstance?: unknown;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    globalForAuth.betterAuthInstance = undefined;
    process.env = {
      ...originalEnv,
      NODE_ENV: "test",
      BETTER_AUTH_SECRET: "12345678901234567890123456789012",
      BETTER_AUTH_URL: "http://localhost:3000",
      BETTER_AUTH_TRUSTED_ORIGINS: "http://localhost:3000, https://weezard.co",
    };
    delete process.env.RESEND_API_KEY;
    delete process.env.RESEND_FROM_EMAIL;
  });

  afterEach(() => {
    process.env = originalEnv;
    globalForAuth.betterAuthInstance = undefined;
  });

  it("throws descriptive error when auth env is missing or invalid", () => {
    process.env.BETTER_AUTH_SECRET = "too-short";
    expect(() => getAuth()).toThrow(/Invalid environment configuration/);
  });

  it("configures trustedOrigins, disableSignUp, revokeSessionsOnPasswordReset, and rateLimit", () => {
    const auth = getAuth() as unknown as {
      config: {
        trustedOrigins: string[];
        emailAndPassword: {
          disableSignUp: boolean;
          revokeSessionsOnPasswordReset: boolean;
        };
        rateLimit: { enabled: boolean };
      };
    };

    expect(auth.config.trustedOrigins).toEqual([
      "http://localhost:3000",
      "https://weezard.co",
    ]);
    expect(auth.config.emailAndPassword.disableSignUp).toBe(true);
    expect(auth.config.emailAndPassword.revokeSessionsOnPasswordReset).toBe(
      true
    );
    expect(auth.config.rateLimit.enabled).toBe(true);
  });

  it("logs reset link in non-production when Resend keys are missing, and throws in production", async () => {
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
    const auth = getAuth() as unknown as {
      config: {
        emailAndPassword: {
          sendResetPassword: (args: {
            user: { email: string; name?: string };
            url: string;
          }) => Promise<void>;
        };
      };
    };

    await auth.config.emailAndPassword.sendResetPassword({
      user: { email: "admin@weezard.co", name: "Admin" },
      url: "http://localhost:3000/admin/reset-password?token=abc",
    });

    expect(infoSpy).toHaveBeenCalledWith(
      expect.stringContaining("http://localhost:3000/admin/reset-password?token=abc")
    );
    infoSpy.mockRestore();

    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    await expect(
      auth.config.emailAndPassword.sendResetPassword({
        user: { email: "admin@weezard.co" },
        url: "https://weezard.co/admin/reset-password?token=abc",
      })
    ).rejects.toThrow(
      "RESEND_API_KEY and RESEND_FROM_EMAIL must be configured in production."
    );
  });

  it("escapes user.name in HTML email and throws when Resend returns an error", async () => {
    process.env.RESEND_API_KEY = "re_test_123";
    process.env.RESEND_FROM_EMAIL = "no-reply@weezard.co";
    mockSendEmail.mockResolvedValueOnce({ data: { id: "e1" }, error: null });

    const auth = getAuth() as unknown as {
      config: {
        emailAndPassword: {
          sendResetPassword: (args: {
            user: { email: string; name?: string };
            url: string;
          }) => Promise<void>;
        };
      };
    };

    await auth.config.emailAndPassword.sendResetPassword({
      user: { email: "admin@weezard.co", name: "<script>alert(1)</script>" },
      url: "http://localhost:3000/admin/reset-password?token=abc",
    });

    expect(mockSendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        html: expect.stringContaining("&lt;script&gt;alert(1)&lt;/script&gt;"),
      })
    );

    mockSendEmail.mockResolvedValueOnce({
      data: null,
      error: { message: "Domain not verified" },
    });

    await expect(
      auth.config.emailAndPassword.sendResetPassword({
        user: { email: "admin@weezard.co", name: "Admin" },
        url: "http://localhost:3000/admin/reset-password?token=abc",
      })
    ).rejects.toThrow("Failed to send password reset email: Domain not verified");
  });
});
