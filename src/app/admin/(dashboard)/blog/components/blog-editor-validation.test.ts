/**
 * @fileoverview Unit tests for blog editor validation, slug suggestion, tag parsing, and API error mapping.
 */

import { describe, expect, it } from "vitest";
import {
  parseBlogApiErrorToFieldMap,
  parseBlogTagsInput,
  suggestBlogSlug,
  validateBlogEditorForm,
} from "./blog-editor-validation";

function baseArgs() {
  return {
    mode: "create" as const,
    title: "Technical SEO Checklist",
    slug: "technical-seo-checklist",
    excerpt: "A complete checklist for crawlability and indexing.",
    category: "Digital Marketing",
    tags: ["SEO", "Marketing"],
    isFeatured: false,
    readTimeMinutes: 4,
    status: "DRAFT" as const,
    coverImageId: "media-1",
    seoTitle: "",
    seoDescription: "",
    publishedAtInput: "",
    initialPublishedAt: null,
    authorName: "Nahian Mussarat Isha",
    authorRole: "",
    dateDisplay: "",
    blocks: [
      {
        type: "paragraph" as const,
        text: "Start with clean technical architecture.",
      },
    ],
  };
}

describe("blog-editor-validation", () => {
  it("suggests normalized lowercase slugs from titles", () => {
    expect(suggestBlogSlug("What Does PPC Stand For? (2026 Guide)")).toBe(
      "what-does-ppc-stand-for-2026-guide"
    );
  });

  it("parses comma-separated tags cleanly and deduplicates", () => {
    expect(parseBlogTagsInput("PPC, Google Ads, SEO", ["SEO"])).toEqual([
      "SEO",
      "PPC",
      "Google Ads",
    ]);
  });

  it("accepts valid create payloads and normalizes empty optional strings", () => {
    const result = validateBlogEditorForm(baseArgs());
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.payload).toMatchObject({
        title: "Technical SEO Checklist",
        slug: "technical-seo-checklist",
        seoTitle: null,
        seoDescription: null,
        publishedAt: null,
      });
    }
  });

  it("returns field errors for missing title, reserved slug, invalid read time, missing authorName, and empty blocks", () => {
    const result = validateBlogEditorForm({
      ...baseArgs(),
      title: "   ",
      slug: "new",
      excerpt: "",
      category: "",
      readTimeMinutes: 0,
      authorName: "",
      blocks: [],
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.fieldErrors.title).toBeDefined();
      expect(result.fieldErrors.slug).toContain("reserved");
      expect(result.fieldErrors.excerpt).toBeDefined();
      expect(result.fieldErrors.category).toBeDefined();
      expect(result.fieldErrors.readTimeMinutes).toBeDefined();
      expect(result.fieldErrors["content.authorName"]).toBeDefined();
      expect(result.fieldErrors["content.blocks"]).toBeDefined();
    }
  });

  it("omits publishedAt on edit when it was originally null and remains blank", () => {
    const result = validateBlogEditorForm({
      ...baseArgs(),
      mode: "edit",
      status: "PUBLISHED",
      publishedAtInput: "",
      initialPublishedAt: null,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect("publishedAt" in result.payload).toBe(false);
    }
  });

  it("parses API validation errors into field error keys", () => {
    const map = parseBlogApiErrorToFieldMap(
      'Slug "new" is reserved and cannot be used for a blog post.'
    );
    expect(map.slug).toContain("reserved");
  });
});
