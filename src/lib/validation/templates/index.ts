/**
 * @fileoverview Code-first Zod validation registry keyed by PageTemplate and ServiceTemplate keys.
 * Ensures stored JSONB section payloads match expected React component contracts before write or render.
 */

import { z } from "zod";
import {
  aboutUsSectionsSchema,
  blogSectionsSchema,
  contactUsSectionsSchema,
  homeSectionsSchema,
  portfolioSectionsSchema,
  pricingSectionsSchema,
  reviewsSectionsSchema,
  servicesOverviewSectionsSchema,
} from "./page-templates";
import {
  digitalMarketingSectionsSchema,
  webDesignSectionsSchema,
  webDevelopmentSectionsSchema,
} from "./service-templates";

export const PAGE_TEMPLATE_KEYS = [
  "home",
  "about-us",
  "contact-us",
  "pricing",
  "blog",
  "portfolio",
  "reviews",
  "services",
] as const;

export const SERVICE_TEMPLATE_KEYS = [
  "web-design",
  "web-development",
  "digital-marketing",
] as const;

export type PageTemplateKey = (typeof PAGE_TEMPLATE_KEYS)[number];
export type ServiceTemplateKey = (typeof SERVICE_TEMPLATE_KEYS)[number];

export const templateSectionSchemas: Record<string, z.ZodTypeAny> = {
  home: homeSectionsSchema,
  "about-us": aboutUsSectionsSchema,
  "contact-us": contactUsSectionsSchema,
  pricing: pricingSectionsSchema,
  blog: blogSectionsSchema,
  portfolio: portfolioSectionsSchema,
  reviews: reviewsSectionsSchema,
  services: servicesOverviewSectionsSchema,
  "web-design": webDesignSectionsSchema,
  "web-development": webDevelopmentSectionsSchema,
  "digital-marketing": digitalMarketingSectionsSchema,
};

/**
 * Re-attaches a sanitized `hiddenSections: string[]` array to a parsed sections object
 * when present in the raw input, so Zod's object stripping does not drop visibility state.
 */
export function preserveHiddenSections(
  rawSections: unknown,
  parsedSections: Record<string, unknown>
): Record<string, unknown> {
  if (
    !rawSections ||
    typeof rawSections !== "object" ||
    Array.isArray(rawSections) ||
    !("hiddenSections" in rawSections)
  ) {
    return parsedSections;
  }

  const rawHidden = (rawSections as Record<string, unknown>).hiddenSections;
  if (!Array.isArray(rawHidden)) return parsedSections;

  const cleaned = Array.from(
    new Set(
      rawHidden.filter(
        (item): item is string => typeof item === "string" && item.length > 0
      )
    )
  );
  if (cleaned.length === 0) return parsedSections;

  return {
    ...parsedSections,
    hiddenSections: cleaned,
  };
}

/**
 * Checks whether a section key is marked hidden in a `sections` JSON payload.
 */
export function isSectionHidden(
  sections: Record<string, unknown> | undefined | null,
  sectionKey: string
): boolean {
  if (!sections || typeof sections !== "object") return false;
  const hidden = sections.hiddenSections;
  return Array.isArray(hidden) && hidden.includes(sectionKey);
}

/**
 * Validates JSON section payloads against the registered Zod schema for a template key.
 * Preserves an optional `hiddenSections: string[]` list used by the CMS visibility toggle.
 */
export function validateTemplateSections(
  templateKey: string,
  sections: unknown
): { success: true; data: Record<string, unknown> } | { success: false; error: string } {
  if (!Object.hasOwn(templateSectionSchemas, templateKey)) {
    return {
      success: false,
      error: `Unknown template key "${templateKey}".`,
    };
  }

  const schema = templateSectionSchemas[templateKey];
  const parsed = schema.safeParse(sections);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues
        .map((issue) =>
          issue.path.length > 0
            ? `${issue.path.join(".")}: ${issue.message}`
            : issue.message
        )
        .join("; "),
    };
  }

  return {
    success: true,
    data: preserveHiddenSections(sections, parsed.data as Record<string, unknown>),
  };
}
