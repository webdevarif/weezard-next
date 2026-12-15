import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SEED_PAGES } from "@/lib/seed-data/pages";
import {
  clearSectionFieldErrors,
  collectSectionKeysWithErrors,
  deletePageRequest,
  parseApiErrorToFieldMap,
  savePageRequest,
  validatePageBuilderForm,
} from "./page-builder-validation";

const VALID_BLOG_SECTIONS = SEED_PAGES.find((p) => p.slug === "blog")!.sections;

describe("page-builder-validation (Spec 0005 AC-2, AC-3, AC-4)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("parseApiErrorToFieldMap", () => {
    it("prefixes known section error paths with sections. while leaving top-level and already-prefixed paths intact", () => {
      const parsed = parseApiErrorToFieldMap(
        "hero.title: Required; faqs.items.0.question: Too short; sections.hero.subtitle: Bad; slug: Already taken; General unexpected error"
      );

      expect(parsed).toEqual({
        "sections.hero.title": "Required",
        "sections.faqs.items.0.question": "Too short",
        "sections.hero.subtitle": "Bad",
        slug: "Already taken",
      });
    });
  });

  describe("validatePageBuilderForm", () => {
    it("validates create payloads and rejects reserved slugs", () => {
      const valid = validatePageBuilderForm({
        mode: "create",
        templateId: "tpl-blog",
        templateKey: "blog",
        isSystemPage: false,
        title: "Summer Insights",
        slug: "Summer-Insights",
        status: "DRAFT",
        sections: VALID_BLOG_SECTIONS,
        seoTitle: "",
        seoDescription: "  ",
        ogImageUrl: "",
      });

      expect(valid.success).toBe(true);
      if (valid.success) {
        expect(valid.payload).toMatchObject({
          title: "Summer Insights",
          slug: "summer-insights",
          templateId: "tpl-blog",
          status: "DRAFT",
          seoTitle: null,
          seoDescription: null,
          ogImageUrl: null,
        });
      }

      const reserved = validatePageBuilderForm({
        mode: "create",
        templateId: "tpl-blog",
        templateKey: "blog",
        isSystemPage: false,
        title: "Pricing Clone",
        slug: "pricing",
        status: "DRAFT",
        sections: VALID_BLOG_SECTIONS,
        seoTitle: "",
        seoDescription: "",
        ogImageUrl: "",
      });

      expect(reserved.success).toBe(false);
      if (!reserved.success) {
        expect(reserved.fieldErrors.slug).toContain("reserved");
      }
    });

    it("omits slug in edit mode for system pages and collects nested sections.* errors", () => {
      const validSystemEdit = validatePageBuilderForm({
        mode: "edit",
        templateId: "tpl-blog",
        templateKey: "blog",
        isSystemPage: true,
        title: "Blog Updated",
        slug: "blog",
        status: "PUBLISHED",
        sections: VALID_BLOG_SECTIONS,
        seoTitle: "Blog SEO",
        seoDescription: "",
        ogImageUrl: "/seed-assets/blog/hero/hero-bg.webp",
      });

      expect(validSystemEdit.success).toBe(true);
      if (validSystemEdit.success) {
        expect(validSystemEdit.payload).not.toHaveProperty("slug");
        expect(validSystemEdit.payload).not.toHaveProperty("templateId");
      }

      const invalidSections = validatePageBuilderForm({
        mode: "edit",
        templateId: "tpl-blog",
        templateKey: "blog",
        isSystemPage: true,
        title: "Blog Updated",
        slug: "blog",
        status: "PUBLISHED",
        sections: { hero: { title: "", subtitle: "" }, faqs: { title: "", items: [] } },
        seoTitle: "",
        seoDescription: "",
        ogImageUrl: "#bad-anchor",
      });

      expect(invalidSections.success).toBe(false);
      if (!invalidSections.success) {
        expect(invalidSections.fieldErrors["sections.hero.title"]).toBeDefined();
        expect(invalidSections.fieldErrors["sections.faqs.items"]).toBeDefined();
        expect(invalidSections.fieldErrors.ogImageUrl).toBeDefined();
      }
    });
  });

  describe("savePageRequest & deletePageRequest", () => {
    it("sends POST on create, PATCH on edit, and maps server validation errors with sections. prefix", async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({ item: { id: "pg-1", slug: "custom" } }),
            { status: 201 }
          )
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({ error: "hero.title: Required; slug: Taken" }),
            { status: 422 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      const okRes = await savePageRequest("create", undefined, { title: "Hi" });
      expect(okRes).toEqual({
        ok: true,
        item: { id: "pg-1", slug: "custom" },
      });
      expect(fetchMock).toHaveBeenNthCalledWith(
        1,
        "/api/admin/pages",
        expect.objectContaining({ method: "POST" })
      );

      const errRes = await savePageRequest("edit", "pg-1", { title: "Hi" });
      expect(errRes).toEqual({
        ok: false,
        message: "hero.title: Required; slug: Taken",
        fieldErrors: {
          "sections.hero.title": "Required",
          slug: "Taken",
        },
      });
      expect(fetchMock).toHaveBeenNthCalledWith(
        2,
        "/api/admin/pages/pg-1",
        expect.objectContaining({ method: "PATCH" })
      );
    });

    it("deletes custom page and throws error message on failure", async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ deleted: true, id: "pg-1" }), {
            status: 200,
          })
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({ error: "Protected system pages cannot be deleted." }),
            { status: 409 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      await expect(deletePageRequest("pg-1")).resolves.toBeUndefined();
      await expect(deletePageRequest("pg-home")).rejects.toThrow(
        "Protected system pages cannot be deleted."
      );
    });
  });

  describe("section error map helpers", () => {
    it("collects section keys to expand and clears errors for a reset section", () => {
      const errors = {
        "sections.hero.title": "Required",
        "sections.faqs.items.0.question": "Required",
        slug: "Taken",
      };
      expect(collectSectionKeysWithErrors(errors)).toEqual({
        hero: true,
        faqs: true,
      });
      expect(clearSectionFieldErrors(errors, "hero")).toEqual({
        "sections.faqs.items.0.question": "Required",
        slug: "Taken",
      });
    });
  });
});
