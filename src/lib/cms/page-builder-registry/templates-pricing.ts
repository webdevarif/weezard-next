/**
 * @fileoverview Structured section descriptors for the `pricing` page template.
 */

import {
  comparisonRowItemFields,
  faqsSectionDescriptor,
  featureCardItemFields,
  imageRefArrayField,
  pricingTierSummaryItemFields,
  promoBannerSectionDescriptor,
} from "./shared-fields";
import type { PageTemplateRegistryEntry } from "./types";

export const PRICING_TEMPLATE_REGISTRY: PageTemplateRegistryEntry = {
  key: "pricing",
  defaultOrder: [
    "hero",
    "everyPackage",
    "tiers",
    "comparisonTable",
    "ctaBanner",
    "whyChoose",
    "servicesHighlight",
    "solutions",
    "customPlan",
    "readyToBuild",
    "limitedOffer",
    "faqs",
  ],
  sections: {
    hero: {
      key: "hero",
      label: "Pricing Hero",
      kind: "object",
      fields: [
        { key: "badge", label: "Badge", kind: "text" },
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea", required: true },
        { key: "accentImage", label: "Accent Image", kind: "imageRef" },
        imageRefArrayField("floatingImages", "Floating Images", "Image"),
      ],
    },
    everyPackage: {
      key: "everyPackage",
      label: "Every Package Includes",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "description", label: "Description", kind: "textarea" },
        { key: "photo", label: "Feature Photo", kind: "imageRef" },
        { key: "priceTag", label: "Price Tag Graphic", kind: "imageRef" },
        {
          key: "items",
          label: "Included Benefits",
          kind: "stringList",
          itemLabel: "Benefit",
          minItems: 1,
        },
      ],
    },
    tiers: {
      key: "tiers",
      label: "Pricing Tiers",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        {
          key: "list",
          label: "Pricing Plans",
          kind: "objectArray",
          itemLabel: "Plan",
          minItems: 1,
          itemFields: pricingTierSummaryItemFields,
        },
      ],
    },
    comparisonTable: {
      key: "comparisonTable",
      label: "Comparison Table",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        {
          key: "rows",
          label: "Comparison Rows",
          kind: "objectArray",
          itemLabel: "Row",
          minItems: 1,
          itemFields: comparisonRowItemFields,
        },
      ],
    },
    ctaBanner: promoBannerSectionDescriptor("ctaBanner", "Mid-Page CTA Banner"),
    whyChoose: {
      key: "whyChoose",
      label: "Why Choose Weezard",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        {
          key: "items",
          label: "Comparison Points",
          kind: "objectArray",
          itemLabel: "Point",
          minItems: 1,
          itemFields: featureCardItemFields,
        },
      ],
    },
    servicesHighlight: {
      key: "servicesHighlight",
      label: "Services Highlight",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "visual", label: "Highlight Visual", kind: "imageRef" },
        {
          key: "items",
          label: "Highlighted Services",
          kind: "objectArray",
          itemLabel: "Service",
          minItems: 1,
          itemFields: featureCardItemFields,
        },
      ],
    },
    solutions: {
      key: "solutions",
      label: "Built to Grow Solutions",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        {
          key: "items",
          label: "Solution Cards",
          kind: "objectArray",
          itemLabel: "Solution",
          minItems: 1,
          itemFields: featureCardItemFields,
        },
      ],
    },
    customPlan: {
      key: "customPlan",
      label: "Custom Plan CTA",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "description", label: "Description", kind: "textarea", required: true },
        { key: "cta", label: "Call to Action", kind: "ctaLink", required: true },
      ],
    },
    readyToBuild: {
      key: "readyToBuild",
      label: "Ready to Build",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "description", label: "Description", kind: "textarea", required: true },
        { key: "cta", label: "Call to Action", kind: "ctaLink", required: true },
        { key: "bannerImage", label: "Banner Image", kind: "imageRef" },
      ],
    },
    limitedOffer: {
      key: "limitedOffer",
      label: "Limited Time Offer",
      kind: "object",
      fields: [
        { key: "badge", label: "Badge", kind: "text" },
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "description", label: "Description", kind: "textarea", required: true },
        { key: "cta", label: "Call to Action", kind: "ctaLink", required: true },
        { key: "priceTagImage", label: "Price Tag Image", kind: "imageRef" },
      ],
    },
    faqs: faqsSectionDescriptor(false),
  },
};
