/**
 * @fileoverview Code-first structured field descriptor registry and helpers for all 8 PageTemplate keys.
 */

import type { PageTemplateKey } from "@/lib/validation/templates";
import {
  ABOUT_US_TEMPLATE_REGISTRY,
  CONTACT_US_TEMPLATE_REGISTRY,
} from "./templates-core";
import { HOME_TEMPLATE_REGISTRY } from "./templates-home";
import {
  BLOG_TEMPLATE_REGISTRY,
  PORTFOLIO_TEMPLATE_REGISTRY,
  REVIEWS_TEMPLATE_REGISTRY,
  SERVICES_TEMPLATE_REGISTRY,
} from "./templates-editorial";
import { PRICING_TEMPLATE_REGISTRY } from "./templates-pricing";
import type {
  FieldDescriptor,
  PageTemplateRegistryEntry,
  SectionDescriptor,
} from "./types";

export * from "./types";

export const PAGE_BUILDER_REGISTRY: Record<
  PageTemplateKey,
  PageTemplateRegistryEntry
> = {
  home: HOME_TEMPLATE_REGISTRY,
  "about-us": ABOUT_US_TEMPLATE_REGISTRY,
  "contact-us": CONTACT_US_TEMPLATE_REGISTRY,
  pricing: PRICING_TEMPLATE_REGISTRY,
  blog: BLOG_TEMPLATE_REGISTRY,
  portfolio: PORTFOLIO_TEMPLATE_REGISTRY,
  reviews: REVIEWS_TEMPLATE_REGISTRY,
  services: SERVICES_TEMPLATE_REGISTRY,
};

/**
 * Returns a deep clone of JSON-compatible data so editing template defaults never mutates source objects.
 */
export function deepCloneJson<T>(value: T): T {
  if (value === null || value === undefined) {
    return value;
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Resolves ordered `SectionDescriptor[]` for a template key using `fieldSchema.sections` order when present.
 */
export function getOrderedSectionDescriptors(
  templateKey: string,
  fieldSchema?: Record<string, unknown> | null
): SectionDescriptor[] {
  const entry = PAGE_BUILDER_REGISTRY[templateKey as PageTemplateKey];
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

/**
 * Builds a clean starter item object from an `objectArray` field's `itemFields` descriptors.
 */
export function buildDefaultObjectFromFields(
  fields: FieldDescriptor[]
): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const field of fields) {
    if (field.kind === "boolean") {
      if (field.defaultValue !== undefined) {
        result[field.key] = Boolean(field.defaultValue);
      } else if (field.required) {
        result[field.key] = false;
      }
      continue;
    }

    if (field.kind === "booleanOrText") {
      if (field.defaultValue !== undefined) {
        result[field.key] = field.defaultValue;
      } else if (field.required) {
        result[field.key] = true;
      }
      continue;
    }

    if (field.kind === "number") {
      if (field.defaultValue !== undefined) {
        result[field.key] = Number(field.defaultValue);
      } else if (field.required) {
        result[field.key] = 0;
      }
      continue;
    }

    if (field.kind === "stringList") {
      if (field.required || (field.minItems && field.minItems > 0)) {
        result[field.key] = [""];
      } else {
        result[field.key] = [];
      }
      continue;
    }

    if (field.kind === "objectArray") {
      result[field.key] = [];
      continue;
    }

    if (field.kind === "imageRef") {
      if (field.required) {
        result[field.key] = { src: "", alt: "" };
      }
      continue;
    }

    if (field.kind === "ctaLink") {
      if (field.required) {
        result[field.key] = { label: "", href: "/" };
      }
      continue;
    }

    if (field.kind === "object") {
      if (field.required) {
        result[field.key] = buildDefaultObjectFromFields(field.fields);
      }
      continue;
    }

    if (field.required) {
      result[field.key] =
        typeof field.defaultValue === "string" ? field.defaultValue : "";
    }
  }

  return result;
}
