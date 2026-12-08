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
 * Validates JSON section payloads against the registered Zod schema for a template key.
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
    data: parsed.data as Record<string, unknown>,
  };
}
