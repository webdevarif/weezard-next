/**
 * @fileoverview Better Auth server configuration for Weezard Admin.
 * Configured lazily via getAuth() so static builds without live secrets succeed.
 */

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { Resend } from "resend";
import { prisma } from "@/lib/db/prisma";
import { authEnvSchema, parseEnv } from "@/lib/validation/env";

const globalForAuth = globalThis as unknown as {
  betterAuthInstance?: ReturnType<typeof createAuthInstance>;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function createAuthInstance() {
  const env = parseEnv(authEnvSchema, process.env);

  const trustedOrigins = env.BETTER_AUTH_TRUSTED_ORIGINS
    ? env.BETTER_AUTH_TRUSTED_ORIGINS.split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
    : undefined;

  return betterAuth({
    database: prismaAdapter(prisma, {
      provider: "postgresql",
    }),
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins,
    user: {
      modelName: "adminUser",
      additionalFields: {
        role: {
          type: "string",
          required: false,
          input: false,
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 8,
      revokeSessionsOnPasswordReset: true,
      async sendResetPassword({ user, url }) {
        const apiKey = process.env.RESEND_API_KEY;
        const fromEmail = process.env.RESEND_FROM_EMAIL;

        if (!apiKey || !fromEmail) {
          if (process.env.NODE_ENV === "production") {
            throw new Error(
              "RESEND_API_KEY and RESEND_FROM_EMAIL must be configured in production."
            );
          }
          console.info(`[Auth Dev] Password reset link for ${user.email}: ${url}`);
          return;
        }

        const safeName = escapeHtml(user.name || "there");
        const resend = new Resend(apiKey);
        const { error } = await resend.emails.send({
          from: fromEmail,
          to: user.email,
          subject: "Reset your Weezard Admin password",
          html: [
            `<p>Hi ${safeName},</p>`,
            `<p>We received a request to reset your Weezard Admin password. Click the link below to set a new password:</p>`,
            `<p><a href="${url}">Reset password</a></p>`,
            `<p>This link expires shortly and can only be used once. If you did not request this, you can safely ignore this email.</p>`,
          ].join(""),
          text: `Reset your Weezard Admin password: ${url}`,
        });

        if (error) {
          throw new Error(`Failed to send password reset email: ${error.message}`);
        }
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // 24 hour sliding refresh
      cookieCache: {
        enabled: true,
        maxAge: 300, // 5 minutes
      },
    },
    rateLimit: {
      enabled: true,
      customRules: {
        "/sign-in/email": {
          window: 60,
          max: 5,
        },
        "/request-password-reset": {
          window: 60,
          max: 5,
        },
      },
    },
    advanced: {
      ipAddress: {
        ipAddressHeaders: ["x-forwarded-for", "x-real-ip"],
      },
    },
    plugins: [nextCookies()],
  });
}

/**
 * Returns the singleton Better Auth server instance, initialized lazily at request time.
 */
export function getAuth() {
  if (!globalForAuth.betterAuthInstance) {
    globalForAuth.betterAuthInstance = createAuthInstance();
  }
  return globalForAuth.betterAuthInstance;
}
