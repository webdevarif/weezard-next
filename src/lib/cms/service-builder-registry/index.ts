/**
 * @fileoverview Code-first structured field descriptor registry and ordering helpers for all 3 ServiceTemplate keys.
 */

import {
  buildDefaultObjectFromFields,
  deepCloneJson,
} from "@/lib/cms/page-builder-registry";
import type { ServiceTemplateKey } from "@/lib/validation/templates";
import { DIGITAL_MARKETING_TEMPLATE_REGISTRY } from "./template-digital-marketing";
import { WEB_DESIGN_TEMPLATE_REGISTRY } from "./template-web-design";
import { WEB_DEVELOPMENT_TEMPLATE_REGISTRY } from "./template-web-development";
import type {
  BuilderSectionDescriptor,
  ServiceTemplateRegistryEntry,
} from "./types";

export * from "./types";
export { buildDefaultObjectFromFields, deepCloneJson };

export const SERVICE_BUILDER_REGISTRY: Record<
  ServiceTemplateKey,
  ServiceTemplateRegistryEntry
> = {
  "web-design": WEB_DESIGN_TEMPLATE_REGISTRY,
  "web-development": WEB_DEVELOPMENT_TEMPLATE_REGISTRY,
  "digital-marketing": DIGITAL_MARKETING_TEMPLATE_REGISTRY,
};

/**
 * Set of all section root keys across all registered ServiceTemplates.
 */
export const SERVICE_SECTION_KEYS = new Set<string>(
  Object.values(SERVICE_BUILDER_REGISTRY).flatMap((entry) =>
    Object.keys(entry.sections)
  )
);

/**
 * Resolves ordered `BuilderSectionDescriptor[]` for a service template key using `fieldSchema.sections` order when present.
 */
export function getOrderedServiceSectionDescriptors(
  templateKey: string,
  fieldSchema?: Record<string, unknown> | null
): BuilderSectionDescriptor[] {
  const entry = SERVICE_BUILDER_REGISTRY[templateKey as ServiceTemplateKey];
  if (!entry) {
    return [];
  }

  const schemaSections =
    fieldSchema &&
    typeof fieldSchema === "object" &&
    Array.isArray((fieldSchema as { sections?: unknown }).sections)
      ? ((fieldSchema as { sections: unknown[] }).sections.filter(
          (item): item is string => typeof item === "string"
        ) as string[])
      : entry.defaultOrder;

  const orderedKeys: string[] = [];
  const seen = new Set<string>();

  for (const key of schemaSections) {
    if (Object.hasOwn(entry.sections, key) && !seen.has(key)) {
      seen.add(key);
      orderedKeys.push(key);
    }
  }

  for (const key of entry.defaultOrder) {
    if (Object.hasOwn(entry.sections, key) && !seen.has(key)) {
      seen.add(key);
      orderedKeys.push(key);
    }
  }

  return orderedKeys.map((key) => entry.sections[key]);
}
