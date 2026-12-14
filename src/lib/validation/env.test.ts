import { afterEach, describe, expect, it } from "vitest";
import {
  authEnvSchema,
  cloudinaryEnvSchema,
  databaseEnvSchema,
  googlePlacesEnvSchema,
  isGooglePlacesConfigured,
  isResendConfigured,
  parseEnv,
  resendEnvSchema,
} from "./env";

describe("env validation schemas", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("databaseEnvSchema", () => {
    it("accepts and trims DATABASE_URL and normalizes empty/whitespace DIRECT_URL to undefined", () => {
      const result = databaseEnvSchema.parse({
        DATABASE_URL: "  postgresql://postgres:secret@localhost:5432/weezard  ",
        DIRECT_URL: "   ",
      });
      expect(result).toEqual({
        DATABASE_URL: "postgresql://postgres:secret@localhost:5432/weezard",
        DIRECT_URL: undefined,
      });

      const emptyDirect = databaseEnvSchema.parse({
        DATABASE_URL: "postgresql://pooler/db",
        DIRECT_URL: "",
      });
      expect(emptyDirect.DIRECT_URL).toBeUndefined();

      const withDirect = databaseEnvSchema.parse({
        DATABASE_URL: "postgresql://pooler/db",
        DIRECT_URL: "  postgresql://direct/db  ",
      });
      expect(withDirect.DIRECT_URL).toBe("postgresql://direct/db");
    });

    it("rejects missing or whitespace-only DATABASE_URL", () => {
      expect(databaseEnvSchema.safeParse({}).success).toBe(false);
      expect(databaseEnvSchema.safeParse({ DATABASE_URL: "" }).success).toBe(
        false
      );
      expect(
        databaseEnvSchema.safeParse({ DATABASE_URL: "   " }).success
      ).toBe(false);
    });
  });

  describe("authEnvSchema", () => {
    it("accepts and trims a 32-character secret, valid URL, and normalizes empty BETTER_AUTH_TRUSTED_ORIGINS", () => {
      const secret32 = "a".repeat(32);
      const parsed = authEnvSchema.parse({
        BETTER_AUTH_SECRET: `  ${secret32}  `,
        BETTER_AUTH_URL: "  https://weezard.co  ",
        BETTER_AUTH_TRUSTED_ORIGINS: "   ",
      });
      expect(parsed.BETTER_AUTH_SECRET).toBe(secret32);
      expect(parsed.BETTER_AUTH_URL).toBe("https://weezard.co");
      expect(parsed.BETTER_AUTH_TRUSTED_ORIGINS).toBeUndefined();

      const withOrigins = authEnvSchema.parse({
        BETTER_AUTH_SECRET: secret32,
        BETTER_AUTH_URL: "https://weezard.co",
        BETTER_AUTH_TRUSTED_ORIGINS: " https://weezard.co,https://www.weezard.co ",
      });
      expect(withOrigins.BETTER_AUTH_TRUSTED_ORIGINS).toBe(
        "https://weezard.co,https://www.weezard.co"
      );
    });

    it("rejects a 31-character secret at the minimum length boundary (including whitespace padding)", () => {
      const result = authEnvSchema.safeParse({
        BETTER_AUTH_SECRET: `${"a".repeat(31)}  `,
        BETTER_AUTH_URL: "https://weezard.co",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe(
          "BETTER_AUTH_SECRET must be at least 32 characters"
        );
      }
    });

    it("rejects an invalid BETTER_AUTH_URL", () => {
      const result = authEnvSchema.safeParse({
        BETTER_AUTH_SECRET: "a".repeat(32),
        BETTER_AUTH_URL: "not-a-url",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe(
          "BETTER_AUTH_URL must be a valid URL"
        );
      }
    });
  });

  describe("cloudinaryEnvSchema", () => {
    it("accepts and trims non-empty Cloudinary credentials", () => {
      const parsed = cloudinaryEnvSchema.parse({
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: " weezard ",
        NEXT_PUBLIC_CLOUDINARY_API_KEY: " 1234567890 ",
        CLOUDINARY_API_SECRET: " shhh-secret ",
      });
      expect(parsed).toEqual({
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: "weezard",
        NEXT_PUBLIC_CLOUDINARY_API_KEY: "1234567890",
        CLOUDINARY_API_SECRET: "shhh-secret",
      });
    });

    it("rejects missing, empty, or whitespace-only Cloudinary keys", () => {
      expect(
        cloudinaryEnvSchema.safeParse({
          NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: "weezard",
          NEXT_PUBLIC_CLOUDINARY_API_KEY: "   ",
          CLOUDINARY_API_SECRET: "secret",
        }).success
      ).toBe(false);

      expect(cloudinaryEnvSchema.safeParse({}).success).toBe(false);
    });
  });

  describe("resendEnvSchema", () => {
    it("accepts plain email and 'Display Name <email@domain.com>' formats and trims fields", () => {
      const plain = resendEnvSchema.parse({
        RESEND_API_KEY: " re_123456 ",
        RESEND_FROM_EMAIL: " noreply@weezard.co ",
        LEAD_NOTIFICATION_EMAIL: " hello@weezard.co ",
      });
      expect(plain).toEqual({
        RESEND_API_KEY: "re_123456",
        RESEND_FROM_EMAIL: "noreply@weezard.co",
        LEAD_NOTIFICATION_EMAIL: "hello@weezard.co",
      });

      const displayFormat = resendEnvSchema.parse({
        RESEND_API_KEY: "re_123456",
        RESEND_FROM_EMAIL: "  Weezard Studio <no-reply@weezard.co>  ",
        LEAD_NOTIFICATION_EMAIL: "hello@weezard.co",
      });
      expect(displayFormat.RESEND_FROM_EMAIL).toBe(
        "Weezard Studio <no-reply@weezard.co>"
      );
    });

    it("rejects CR/LF header injection, empty display names, invalid emails, and whitespace-only API key", () => {
      const base = {
        RESEND_API_KEY: "re_123456",
        LEAD_NOTIFICATION_EMAIL: "hello@weezard.co",
      };

      expect(
        resendEnvSchema.safeParse({
          ...base,
          RESEND_FROM_EMAIL: "Weezard <no-reply@weezard.co>\r\nBcc: evil@x.com",
        }).success
      ).toBe(false);

      expect(
        resendEnvSchema.safeParse({
          ...base,
          RESEND_FROM_EMAIL: "no-reply@weezard.co\nBcc: evil@x.com",
        }).success
      ).toBe(false);

      expect(
        resendEnvSchema.safeParse({
          ...base,
          RESEND_FROM_EMAIL: "   <no-reply@weezard.co>",
        }).success
      ).toBe(false);

      expect(
        resendEnvSchema.safeParse({
          ...base,
          RESEND_FROM_EMAIL: "Weezard <not-an-email>",
        }).success
      ).toBe(false);

      expect(
        resendEnvSchema.safeParse({
          ...base,
          RESEND_FROM_EMAIL: "not-an-email",
        }).success
      ).toBe(false);

      expect(
        resendEnvSchema.safeParse({
          RESEND_API_KEY: "re_123456",
          RESEND_FROM_EMAIL: "noreply@weezard.co",
          LEAD_NOTIFICATION_EMAIL: "bad-email",
        }).success
      ).toBe(false);

      expect(
        resendEnvSchema.safeParse({
          RESEND_API_KEY: "   ",
          RESEND_FROM_EMAIL: "noreply@weezard.co",
          LEAD_NOTIFICATION_EMAIL: "hello@weezard.co",
        }).success
      ).toBe(false);
    });

    it("checks isResendConfigured lazily with explicit env or process.env", () => {
      expect(
        isResendConfigured({
          RESEND_API_KEY: "re_123456",
          RESEND_FROM_EMAIL: "Weezard <no-reply@weezard.co>",
          LEAD_NOTIFICATION_EMAIL: "hello@weezard.co",
        })
      ).toBe(true);

      expect(isResendConfigured({})).toBe(false);
      expect(
        isResendConfigured({
          RESEND_API_KEY: "   ",
          RESEND_FROM_EMAIL: "no-reply@weezard.co",
          LEAD_NOTIFICATION_EMAIL: "hello@weezard.co",
        })
      ).toBe(false);
      expect(
        isResendConfigured({
          RESEND_API_KEY: "re_123456",
          RESEND_FROM_EMAIL: "bad-email",
          LEAD_NOTIFICATION_EMAIL: "hello@weezard.co",
        })
      ).toBe(false);

      process.env.RESEND_API_KEY = "re_from_process";
      process.env.RESEND_FROM_EMAIL = "no-reply@weezard.co";
      process.env.LEAD_NOTIFICATION_EMAIL = "hello@weezard.co";
      expect(isResendConfigured()).toBe(true);
    });
  });

  describe("parseEnv", () => {
    it("returns parsed data when provided env is valid", () => {
      const data = parseEnv(databaseEnvSchema, {
        DATABASE_URL: "postgresql://localhost:5432/weezard",
      });
      expect(data).toEqual({
        DATABASE_URL: "postgresql://localhost:5432/weezard",
      });
    });

    it("reads from process.env when no env object is passed", () => {
      process.env.DATABASE_URL = "postgresql://localhost:5432/from_process";
      const data = parseEnv(databaseEnvSchema);
      expect(data.DATABASE_URL).toBe("postgresql://localhost:5432/from_process");
    });

    it("throws a descriptive error listing all failing paths without leaking secret values", () => {
      const sensitiveShortSecret = "super-sensitive-short-secret";

      let caught: Error | undefined;
      try {
        parseEnv(authEnvSchema, {
          BETTER_AUTH_SECRET: sensitiveShortSecret,
          BETTER_AUTH_URL: "invalid",
        });
      } catch (err) {
        caught = err as Error;
      }

      expect(caught).toBeInstanceOf(Error);
      expect(caught?.message).toMatch(/^Invalid environment configuration: /);
      expect(caught?.message).toContain(
        "BETTER_AUTH_SECRET: BETTER_AUTH_SECRET must be at least 32 characters"
      );
      expect(caught?.message).toContain(
        "BETTER_AUTH_URL: BETTER_AUTH_URL must be a valid URL"
      );
      expect(caught?.message).toContain("; ");
      expect(caught?.message).not.toContain(sensitiveShortSecret);
    });
  });

  describe("googlePlacesEnvSchema & isGooglePlacesConfigured", () => {
    it("accepts and trims valid GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID", () => {
      const parsed = googlePlacesEnvSchema.parse({
        GOOGLE_PLACES_API_KEY: "  AIzaSyTestKey123  ",
        GOOGLE_PLACE_ID: "  ChIJN1t_tDeuEmsRUsoyG83frY4-1  ",
      });
      expect(parsed).toEqual({
        GOOGLE_PLACES_API_KEY: "AIzaSyTestKey123",
        GOOGLE_PLACE_ID: "ChIJN1t_tDeuEmsRUsoyG83frY4-1",
      });
      expect(
        isGooglePlacesConfigured({
          GOOGLE_PLACES_API_KEY: "AIzaSyTestKey123",
          GOOGLE_PLACE_ID: "ChIJN1t_tDeuEmsRUsoyG83frY4",
        })
      ).toBe(true);
    });

    it("rejects missing keys, whitespace-only values, and path/query injection characters in GOOGLE_PLACE_ID", () => {
      expect(googlePlacesEnvSchema.safeParse({}).success).toBe(false);
      expect(
        googlePlacesEnvSchema.safeParse({
          GOOGLE_PLACES_API_KEY: "   ",
          GOOGLE_PLACE_ID: "ChIJN1t_tDeuEmsRUsoyG83frY4",
        }).success
      ).toBe(false);
      expect(
        googlePlacesEnvSchema.safeParse({
          GOOGLE_PLACES_API_KEY: "AIzaSyTestKey123",
          GOOGLE_PLACE_ID: "",
        }).success
      ).toBe(false);

      const unsafePlaceIds = [
        "place/123",
        "place?fields=all",
        "../other-resource",
        "place&key=other",
        "place id",
        "place#hash",
      ];
      for (const badId of unsafePlaceIds) {
        expect(
          googlePlacesEnvSchema.safeParse({
            GOOGLE_PLACES_API_KEY: "AIzaSyTestKey123",
            GOOGLE_PLACE_ID: badId,
          }).success
        ).toBe(false);
      }

      expect(isGooglePlacesConfigured({})).toBe(false);
      expect(
        isGooglePlacesConfigured({
          GOOGLE_PLACES_API_KEY: "key",
          GOOGLE_PLACE_ID: "bad/id",
        })
      ).toBe(false);

      process.env.GOOGLE_PLACES_API_KEY = "AIzaTest";
      process.env.GOOGLE_PLACE_ID = "ChIJ123_abc-XYZ";
      expect(isGooglePlacesConfigured()).toBe(true);
    });
  });
});
