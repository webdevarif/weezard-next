import { describe, expect, it } from "vitest";
import { SEED_PAGE_TEMPLATES } from "@/lib/seed-data/pages";
import {
  PAGE_TEMPLATE_KEYS,
  validateTemplateSections,
} from "@/lib/validation/templates";
import {
  PAGE_BUILDER_REGISTRY,
  buildDefaultObjectFromFields,
  deepCloneJson,
  getOrderedSectionDescriptors,
  type FieldDescriptor,
} from "./index";

describe("page-builder-registry (Spec 0005 AC-2)", () => {
  it("maintains 1:1 template and section parity with PAGE_TEMPLATE_KEYS and SEED_PAGE_TEMPLATES", () => {
    expect(Object.keys(PAGE_BUILDER_REGISTRY).sort()).toEqual(
      [...PAGE_TEMPLATE_KEYS].sort()
    );

    for (const template of SEED_PAGE_TEMPLATES) {
      const entry = PAGE_BUILDER_REGISTRY[template.key];
      expect(entry).toBeDefined();

      const schemaSections = (template.fieldSchema as { sections: string[] })
        .sections;
      expect(schemaSections).toEqual(entry.defaultOrder);
      expect(Object.keys(entry.sections).sort()).toEqual(
        [...schemaSections].sort()
      );
      expect(Object.keys(template.defaultSections).sort()).toEqual(
        [...schemaSections].sort()
      );

      const validation = validateTemplateSections(
        template.key,
        template.defaultSections
      );
      expect(validation.success).toBe(true);
    }
  });

  it("orders descriptors by fieldSchema.sections, deduplicates, and appends omitted defaultOrder sections", () => {
    const orderedBlog = getOrderedSectionDescriptors("blog", {
      sections: ["faqs", "hero", "faqs", "unknownSection"],
    });
    expect(orderedBlog.map((s) => s.key)).toEqual(["faqs", "hero"]);

    const partialHome = getOrderedSectionDescriptors("home", {
      sections: ["ctaVision", "hero"],
    });
    expect(partialHome[0].key).toBe("ctaVision");
    expect(partialHome[1].key).toBe("hero");
    expect(partialHome).toHaveLength(
      PAGE_BUILDER_REGISTRY.home.defaultOrder.length
    );

    expect(getOrderedSectionDescriptors("unknown-key")).toEqual([]);
  });

  it("deepCloneJson clones objects without shared references and preserves null/undefined", () => {
    const source = { nested: { items: [1, 2] } };
    const cloned = deepCloneJson(source);
    expect(cloned).toEqual(source);
    expect(cloned).not.toBe(source);
    expect(cloned.nested).not.toBe(source.nested);
    expect(deepCloneJson(null)).toBeNull();
    expect(deepCloneJson(undefined)).toBeUndefined();
  });

  it("buildDefaultObjectFromFields constructs starter values for all field kinds", () => {
    const fields: FieldDescriptor[] = [
      { key: "title", label: "Title", kind: "text", required: true, defaultValue: "Starter" },
      { key: "optionalNote", label: "Note", kind: "textarea" },
      { key: "featured", label: "Featured", kind: "boolean", required: true },
      { key: "support", label: "Support", kind: "booleanOrText", defaultValue: "24/7" },
      { key: "step", label: "Step", kind: "number", required: true },
      { key: "tags", label: "Tags", kind: "stringList", minItems: 1 },
      { key: "optionalTags", label: "Optional Tags", kind: "stringList" },
      { key: "cards", label: "Cards", kind: "objectArray", itemFields: [] },
      { key: "image", label: "Image", kind: "imageRef", required: true },
      { key: "cta", label: "CTA", kind: "ctaLink", required: true },
      {
        key: "nested",
        label: "Nested",
        kind: "object",
        required: true,
        fields: [{ key: "heading", label: "Heading", kind: "text", required: true }],
      },
    ];

    expect(buildDefaultObjectFromFields(fields)).toEqual({
      title: "Starter",
      featured: false,
      support: "24/7",
      step: 0,
      tags: [""],
      optionalTags: [],
      cards: [],
      image: { src: "", alt: "" },
      cta: { label: "", href: "/" },
      nested: { heading: "" },
    });
  });
});
