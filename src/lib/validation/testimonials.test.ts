import { describe, expect, it } from "vitest";
import {
  DEFAULT_TESTIMONIALS_PAGE_SIZE,
  MAX_TESTIMONIALS_PAGE_SIZE,
  formatTestimonialZodError,
  googleSyncRequestSchema,
  testimonialCreateSchema,
  testimonialQuerySchema,
  testimonialReorderSchema,
  testimonialUpdateSchema,
  toTestimonialDto,
} from "./testimonials";

describe("testimonial validation schemas", () => {
  describe("testimonialQuerySchema", () => {
    it("applies pagination defaults and trims query filters", () => {
      const parsed = testimonialQuerySchema.parse({
        q: "  Aurelia  ",
        status: "PENDING",
        source: "GOOGLE",
        category: "  Website Design  ",
        featured: "true",
      });

      expect(parsed).toEqual({
        q: "Aurelia",
        status: "PENDING",
        source: "GOOGLE",
        category: "Website Design",
        featured: true,
        page: 1,
        pageSize: DEFAULT_TESTIMONIALS_PAGE_SIZE,
      });
    });

    it("rejects out-of-range pageSize and invalid enum/boolean filters", () => {
      expect(
        testimonialQuerySchema.safeParse({
          pageSize: MAX_TESTIMONIALS_PAGE_SIZE + 1,
        }).success
      ).toBe(false);
      expect(
        testimonialQuerySchema.safeParse({ status: "REJECTED" }).success
      ).toBe(false);
      expect(
        testimonialQuerySchema.safeParse({ source: "YELP" }).success
      ).toBe(false);
      expect(
        testimonialQuerySchema.safeParse({ featured: "maybe" }).success
      ).toBe(false);
    });
  });

  describe("testimonialCreateSchema", () => {
    it("applies defaults, normalizes empty strings to null, and validates safeAssetUrlSchema", () => {
      const parsed = testimonialCreateSchema.parse({
        authorName: "  Jane Doe  ",
        authorRole: "   ",
        companyName: "",
        category: "Website Design",
        authorAvatarUrl: "   ",
        quote: "  Amazing product launch.  ",
      });

      expect(parsed).toEqual({
        authorName: "Jane Doe",
        authorRole: null,
        companyName: null,
        category: "Website Design",
        authorAvatarUrl: null,
        rating: 5,
        quote: "Amazing product launch.",
        status: "APPROVED",
        isFeatured: false,
      });
    });

    it("excludes source, externalId, and syncedAt via .strict() and rejects unsafe avatars/categories/ratings", () => {
      const base = {
        authorName: "Jane Doe",
        category: "Web Development" as const,
        quote: "Great engineering team.",
      };

      expect(
        testimonialCreateSchema.safeParse({ ...base, source: "GOOGLE" }).success
      ).toBe(false);
      expect(
        testimonialCreateSchema.safeParse({
          ...base,
          externalId: "google:places/1/reviews/1",
        }).success
      ).toBe(false);
      expect(
        testimonialCreateSchema.safeParse({
          ...base,
          syncedAt: new Date().toISOString(),
        }).success
      ).toBe(false);

      expect(
        testimonialCreateSchema.safeParse({ ...base, category: "SEO" }).success
      ).toBe(false);
      expect(
        testimonialCreateSchema.safeParse({ ...base, rating: 0.5 }).success
      ).toBe(false);
      expect(
        testimonialCreateSchema.safeParse({ ...base, rating: 5.5 }).success
      ).toBe(false);
      expect(
        testimonialCreateSchema.safeParse({
          ...base,
          authorAvatarUrl: "#anchor",
        }).success
      ).toBe(false);
      expect(
        testimonialCreateSchema.safeParse({
          ...base,
          authorAvatarUrl: "javascript:alert(1)",
        }).success
      ).toBe(false);
    });
  });

  describe("testimonialUpdateSchema", () => {
    it("omits top-level defaults for partial PATCH updates and rejects provenance fields", () => {
      const parsed = testimonialUpdateSchema.parse({
        status: "HIDDEN",
        authorAvatarUrl: "",
      });
      expect(parsed).toEqual({
        status: "HIDDEN",
        authorAvatarUrl: null,
      });
      expect(parsed).not.toHaveProperty("rating");
      expect(parsed).not.toHaveProperty("isFeatured");

      expect(
        testimonialUpdateSchema.safeParse({ source: "MANUAL" }).success
      ).toBe(false);
      expect(
        testimonialUpdateSchema.safeParse({ externalId: "x" }).success
      ).toBe(false);
      expect(
        testimonialUpdateSchema.safeParse({ syncedAt: null }).success
      ).toBe(false);
    });
  });

  describe("testimonialReorderSchema & googleSyncRequestSchema", () => {
    it("rejects empty or duplicate orderedIds", () => {
      expect(
        testimonialReorderSchema.safeParse({ orderedIds: [] }).success
      ).toBe(false);
      expect(
        testimonialReorderSchema.safeParse({ orderedIds: ["a", "a"] }).success
      ).toBe(false);
      expect(
        testimonialReorderSchema.parse({ orderedIds: ["a", "b"] })
      ).toEqual({ orderedIds: ["a", "b"] });
    });

    it("applies defaults on empty googleSyncRequestSchema and rejects invalid category", () => {
      expect(googleSyncRequestSchema.parse({})).toEqual({
        defaultCategory: "Website Design",
        autoApprove: false,
      });
      expect(
        googleSyncRequestSchema.safeParse({ defaultCategory: "SEO" }).success
      ).toBe(false);
    });
  });

  describe("toTestimonialDto & formatTestimonialZodError", () => {
    it("serializes Date fields and formats Zod issues cleanly", () => {
      const dto = toTestimonialDto({
        id: "t-1",
        source: "GOOGLE",
        externalId: "google:places/p1/reviews/r1",
        category: "Digital Marketing",
        authorName: "Alex",
        authorRole: null,
        companyName: null,
        authorAvatarUrl: "https://lh3.googleusercontent.com/a/avatar",
        rating: 4.5,
        quote: "Great results",
        status: "PENDING",
        isFeatured: false,
        sortOrder: 3,
        syncedAt: new Date("2026-12-08T10:00:00.000Z"),
        createdAt: new Date("2026-12-08T09:00:00.000Z"),
        updatedAt: new Date("2026-12-08T10:00:00.000Z"),
      });

      expect(dto.syncedAt).toBe("2026-12-08T10:00:00.000Z");
      expect(dto.createdAt).toBe("2026-12-08T09:00:00.000Z");

      const err = testimonialCreateSchema.safeParse({
        authorName: "",
        category: "Website Design",
        quote: "Hi",
      });
      expect(err.success).toBe(false);
      if (!err.success) {
        expect(formatTestimonialZodError(err.error)).toContain("authorName:");
      }
    });
  });
});
