import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SEED_SERVICES } from "@/lib/seed-data/services";
import {
  clearSectionFieldErrors,
  collectSectionKeysWithErrors,
  deleteServiceRequest,
  parseServiceApiErrorToFieldMap,
  saveServiceRequest,
  validateServiceBuilderForm,
} from "./service-builder-validation";

const VALID_WEB_DEV_SECTIONS = SEED_SERVICES.find(
  (s) => s.slug === "web-development"
)!.sections;

describe("service-builder-validation (Spec 0006 AC-2, AC-3, AC-4)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("parseServiceApiErrorToFieldMap", () => {
    it("prefixes known SERVICE_SECTION_KEYS error paths with sections. while keeping top-level and already-prefixed paths intact", () => {
      const parsed = parseServiceApiErrorToFieldMap(
        "hero.title: Required; strategySteps.steps.0.title: Missing; packageBreakdown.items.0.description: Too short; sections.hero.subtitle: Bad; heroImageId: Unknown asset; General server failure"
      );

      expect(parsed).toEqual({
        "sections.hero.title": "Required",
        "sections.strategySteps.steps.0.title": "Missing",
        "sections.packageBreakdown.items.0.description": "Too short",
        "sections.hero.subtitle": "Bad",
        heroImageId: "Unknown asset",
      });
    });
  });

  describe("validateServiceBuilderForm", () => {
    it("validates create payloads, normalizes optional fields, and rejects reserved slugs", () => {
      const valid = validateServiceBuilderForm({
        mode: "create",
        templateId: "tpl-dev",
        templateKey: "web-development",
        isSystemService: false,
        title: "Technical SEO",
        slug: "  Technical-SEO  ",
        shortDescription: "Crawlability and Core Web Vitals.",
        status: "DRAFT",
        sortOrder: 2,
        heroImageId: "media-1",
        sections: VALID_WEB_DEV_SECTIONS,
        seoTitle: "",
        seoDescription: "  ",
      });

      expect(valid.success).toBe(true);
      if (valid.success) {
        expect(valid.payload).toMatchObject({
          title: "Technical SEO",
          slug: "technical-seo",
          shortDescription: "Crawlability and Core Web Vitals.",
          templateId: "tpl-dev",
          status: "DRAFT",
          sortOrder: 2,
          heroImageId: "media-1",
          seoTitle: null,
          seoDescription: null,
        });
      }

      const reserved = validateServiceBuilderForm({
        mode: "create",
        templateId: "tpl-dev",
        templateKey: "web-development",
        isSystemService: false,
        title: "Website Dev",
        slug: "website-development",
        shortDescription: "Reserved slug check.",
        status: "DRAFT",
        sortOrder: 0,
        heroImageId: null,
        sections: VALID_WEB_DEV_SECTIONS,
        seoTitle: "",
        seoDescription: "",
      });

      expect(reserved.success).toBe(false);
      if (!reserved.success) {
        expect(reserved.fieldErrors.slug).toContain("reserved");
      }
    });

    it("omits slug and templateId in edit mode for system services and collects nested sections.* errors", () => {
      const validSystemEdit = validateServiceBuilderForm({
        mode: "edit",
        templateId: "tpl-dev",
        templateKey: "web-development",
        isSystemService: true,
        title: "Web Development Updated",
        slug: "web-development",
        shortDescription: "Full-stack Next.js",
        status: "PUBLISHED",
        sortOrder: 1,
        heroImageId: null,
        sections: VALID_WEB_DEV_SECTIONS,
        seoTitle: "Web Dev SEO",
        seoDescription: "",
      });

      expect(validSystemEdit.success).toBe(true);
      if (validSystemEdit.success) {
        expect(validSystemEdit.payload).not.toHaveProperty("slug");
        expect(validSystemEdit.payload).not.toHaveProperty("templateId");
      }

      const invalidSections = validateServiceBuilderForm({
        mode: "edit",
        templateId: "tpl-dev",
        templateKey: "web-development",
        isSystemService: true,
        title: "Web Development",
        slug: "web-development",
        shortDescription: "",
        status: "PUBLISHED",
        sortOrder: 1,
        heroImageId: null,
        sections: {
          hero: { title: "", subtitle: "" },
          faqs: { title: "", items: [] },
        },
        seoTitle: "",
        seoDescription: "",
      });

      expect(invalidSections.success).toBe(false);
      if (!invalidSections.success) {
        expect(
          invalidSections.fieldErrors["sections.hero.title"]
        ).toBeDefined();
        expect(
          invalidSections.fieldErrors["sections.faqs.items"]
        ).toBeDefined();
        expect(invalidSections.fieldErrors.shortDescription).toBeDefined();
      }
    });
  });

  describe("saveServiceRequest & deleteServiceRequest", () => {
    it("sends POST on create, PATCH on edit, and maps server validation errors with sections. prefix", async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({ item: { id: "svc-1", slug: "technical-seo" } }),
            { status: 201 }
          )
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              error: "hero.title: Required; heroImageId: Not found",
            }),
            { status: 422 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      const okRes = await saveServiceRequest("create", undefined, {
        title: "Technical SEO",
      });
      expect(okRes).toEqual({
        ok: true,
        item: { id: "svc-1", slug: "technical-seo" },
      });
      expect(fetchMock).toHaveBeenNthCalledWith(
        1,
        "/api/admin/services",
        expect.objectContaining({ method: "POST" })
      );

      const errRes = await saveServiceRequest("edit", "svc-1", {
        title: "Technical SEO",
      });
      expect(errRes).toEqual({
        ok: false,
        message: "hero.title: Required; heroImageId: Not found",
        fieldErrors: {
          "sections.hero.title": "Required",
          heroImageId: "Not found",
        },
      });
      expect(fetchMock).toHaveBeenNthCalledWith(
        2,
        "/api/admin/services/svc-1",
        expect.objectContaining({ method: "PATCH" })
      );
    });

    it("deletes custom service and throws error message on failure", async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ deleted: true, id: "svc-1" }), {
            status: 200,
          })
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              error: "Protected system services cannot be deleted.",
            }),
            { status: 409 }
          )
        );
      vi.stubGlobal("fetch", fetchMock);

      await expect(deleteServiceRequest("svc-1")).resolves.toBeUndefined();
      await expect(deleteServiceRequest("svc-web-design")).rejects.toThrow(
        "Protected system services cannot be deleted."
      );
    });
  });

  describe("section error map helpers", () => {
    it("collects section keys to expand and clears errors for a reset section", () => {
      const errors = {
        "sections.hero.title": "Required",
        "sections.strategySteps.steps.0.title": "Required",
        slug: "Taken",
      };
      expect(collectSectionKeysWithErrors(errors)).toEqual({
        hero: true,
        strategySteps: true,
      });
      expect(clearSectionFieldErrors(errors, "hero")).toEqual({
        "sections.strategySteps.steps.0.title": "Required",
        slug: "Taken",
      });
    });
  });
});
