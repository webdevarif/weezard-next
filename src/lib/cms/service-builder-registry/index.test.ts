import { describe, expect, it } from "vitest";
import { SEED_SERVICE_TEMPLATES } from "@/lib/seed-data/services";
import {
  SERVICE_TEMPLATE_KEYS,
  validateTemplateSections,
} from "@/lib/validation/templates";
import {
  SERVICE_BUILDER_REGISTRY,
  SERVICE_SECTION_KEYS,
  getOrderedServiceSectionDescriptors,
} from "./index";

describe("service-builder-registry (Spec 0006 AC-2)", () => {
  it("maintains 1:1 template and section parity with SERVICE_TEMPLATE_KEYS and SEED_SERVICE_TEMPLATES", () => {
    expect(Object.keys(SERVICE_BUILDER_REGISTRY).sort()).toEqual(
      [...SERVICE_TEMPLATE_KEYS].sort()
    );

    for (const template of SEED_SERVICE_TEMPLATES) {
      const entry = SERVICE_BUILDER_REGISTRY[template.key];
      expect(entry).toBeDefined();
      expect(entry.key).toBe(template.key);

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

  it("collects all root section keys across all service templates into SERVICE_SECTION_KEYS", () => {
    const expectedKeys = new Set(
      Object.values(SERVICE_BUILDER_REGISTRY).flatMap((entry) =>
        Object.keys(entry.sections)
      )
    );
    expect(SERVICE_SECTION_KEYS).toEqual(expectedKeys);
    expect(SERVICE_SECTION_KEYS.has("hero")).toBe(true);
    expect(SERVICE_SECTION_KEYS.has("strategySteps")).toBe(true);
    expect(SERVICE_SECTION_KEYS.has("packageBreakdown")).toBe(true);
  });

  it("orders descriptors by fieldSchema.sections, deduplicates, ignores unknown keys, and appends omitted defaults", () => {
    const orderedDev = getOrderedServiceSectionDescriptors("web-development", {
      sections: ["conclusion", "hero", "conclusion", "unknownSection"],
    });
    expect(orderedDev[0].key).toBe("conclusion");
    expect(orderedDev[1].key).toBe("hero");
    expect(orderedDev).toHaveLength(
      SERVICE_BUILDER_REGISTRY["web-development"].defaultOrder.length
    );

    const defaultOrdered = getOrderedServiceSectionDescriptors("web-design");
    expect(defaultOrdered.map((s) => s.key)).toEqual(
      SERVICE_BUILDER_REGISTRY["web-design"].defaultOrder
    );

    expect(getOrderedServiceSectionDescriptors("unknown-template")).toEqual([]);
  });
});
