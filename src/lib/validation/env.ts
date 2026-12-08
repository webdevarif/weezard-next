/**
 * @fileoverview Runtime environment variable validation schemas using Zod.
 * Validates server secrets lazily when a feature accesses them so static builds
 * without optional service keys do not fail unnecessarily.
 */

import { z } from "zod";

const emptyToUndefined = (value: unknown) => {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length === 0 ? undefined : trimmed;
  }
  return value;
};

const emailAddressSchema = z.string().email();

const resendFromEmailSchema = z
  .string()
  .trim()
  .min(1, "RESEND_FROM_EMAIL is required")
  .refine((value) => {
    if (/[\r\n]/.test(value)) {
      return false;
    }
    const displayFormatMatch = value.match(/^([^<>]+?)\s*<([^<>]+)>$/);
    if (displayFormatMatch) {
      const displayName = displayFormatMatch[1].trim();
      const extractedEmail = displayFormatMatch[2];
      return (
        displayName.length > 0 &&
        emailAddressSchema.safeParse(extractedEmail).success
      );
    }
    return emailAddressSchema.safeParse(value).success;
  }, 'RESEND_FROM_EMAIL must be a valid email or "Display Name <email@domain.com>"');

export const databaseEnvSchema = z.object({
  DATABASE_URL: z.string().trim().min(1, "DATABASE_URL is required"),
  DIRECT_URL: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
});

export const authEnvSchema = z.object({
  BETTER_AUTH_SECRET: z
    .string()
    .trim()
    .min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z.string().trim().url("BETTER_AUTH_URL must be a valid URL"),
  BETTER_AUTH_TRUSTED_ORIGINS: z.preprocess(
    emptyToUndefined,
    z.string().min(1).optional()
  ),
});

export const cloudinaryEnvSchema = z.object({
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().trim().min(1),
  NEXT_PUBLIC_CLOUDINARY_API_KEY: z.string().trim().min(1),
  CLOUDINARY_API_SECRET: z.string().trim().min(1),
});

export const resendEnvSchema = z.object({
  RESEND_API_KEY: z.string().trim().min(1),
  RESEND_FROM_EMAIL: resendFromEmailSchema,
  LEAD_NOTIFICATION_EMAIL: z.string().trim().email(),
});

/**
 * Checks lazily whether Resend email credentials are configured and valid.
 */
export function isResendConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return resendEnvSchema.safeParse(env).success;
}

export const googlePlacesEnvSchema = z.object({
  GOOGLE_PLACES_API_KEY: z
    .string()
    .trim()
    .min(1, "GOOGLE_PLACES_API_KEY is required"),
  GOOGLE_PLACE_ID: z
    .string()
    .trim()
    .regex(
      /^[A-Za-z0-9_-]+$/,
      "GOOGLE_PLACE_ID must contain only alphanumeric characters, underscores, or hyphens"
    ),
});

/**
 * Checks lazily whether Google Places credentials are configured and valid.
 */
export function isGooglePlacesConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return googlePlacesEnvSchema.safeParse(env).success;
}

/**
 * Validates an environment subset using safeParse and throws a descriptive error if invalid.
 */
export function parseEnv<T extends z.ZodTypeAny>(
  schema: T,
  env: Record<string, string | undefined> = process.env
): z.infer<T> {
  const result = schema.safeParse(env);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return result.data;
}
