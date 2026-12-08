/**
 * @fileoverview Structured section descriptors for the `home` page template.
 */

import {
  faqsSectionDescriptor,
  imageRefArrayField,
  pricingTierSummaryItemFields,
  processStepItemFields,
  statMetricItemFields,
} from "./shared-fields";
import type { PageTemplateRegistryEntry } from "./types";

export const HOME_TEMPLATE_REGISTRY: PageTemplateRegistryEntry = {
  key: "home",
  defaultOrder: [
    "hero",
    "results",
    "coreServices",
    "portfolio",
    "testimonials",
    "workProcess",
    "pricing",
    "blogs",
    "faqs",
    "ctaVision",
  ],
  sections: {
    hero: {
      key: "hero",
      label: "Hero Banner",
      description: "Above-the-fold headline, CTAs, hero visual, trust badges, and floating stats.",
      kind: "object",
      fields: [
        { key: "badge", label: "Badge", kind: "text", required: true },
        { key: "headline", label: "Headline", kind: "text", required: true },
        { key: "highlightedWord", label: "Highlighted Word", kind: "text" },
        { key: "subheadline", label: "Subheadline", kind: "textarea", required: true },
        { key: "primaryCta", label: "Primary CTA", kind: "ctaLink", required: true },
        { key: "secondaryCta", label: "Secondary CTA", kind: "ctaLink" },
        { key: "heroImage", label: "Hero Image", kind: "imageRef", required: true },
        imageRefArrayField("badges", "Trust Badges", "Badge"),
        {
          key: "floatingMetrics",
          label: "Floating Metrics",
          kind: "objectArray",
          itemLabel: "Metric",
          itemFields: statMetricItemFields,
        },
      ],
    },
    results: {
      key: "results",
      label: "Results in Numbers",
      description: "Metric counters and analytics banner.",
      kind: "object",
      fields: [
        { key: "badge", label: "Badge", kind: "text" },
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "description", label: "Description", kind: "textarea" },
        { key: "bannerImage", label: "Banner Image", kind: "imageRef" },
        {
          key: "metrics",
          label: "Metrics",
          kind: "objectArray",
          itemLabel: "Metric",
          minItems: 1,
          itemFields: statMetricItemFields,
        },
      ],
    },
    coreServices: {
      key: "coreServices",
      label: "Core Services",
      description: "Service showcase cards linking to service detail pages.",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        {
          key: "items",
          label: "Service Cards",
          kind: "objectArray",
          itemLabel: "Service Card",
          minItems: 1,
          itemFields: [
            { key: "slug", label: "Slug", kind: "text", required: true },
            { key: "title", label: "Title", kind: "text", required: true },
            { key: "description", label: "Description", kind: "textarea", required: true },
            { key: "image", label: "Card Image", kind: "imageRef", required: true },
            { key: "href", label: "Link URL", kind: "url", required: true },
            { key: "features", label: "Bullet Items", kind: "stringList", itemLabel: "Bullet" },
          ],
        },
      ],
    },
    portfolio: {
      key: "portfolio",
      label: "Portfolio Showcase",
      description: "Selected client work header, CTA, and banner gallery.",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        { key: "cta", label: "Call to Action", kind: "ctaLink" },
        imageRefArrayField("banners", "Showcase Banners", "Banner"),
      ],
    },
    testimonials: {
      key: "testimonials",
      label: "Testimonials Header",
      description: "Heading and CTA above the approved client reviews carousel.",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        { key: "cta", label: "Call to Action", kind: "ctaLink" },
      ],
    },
    workProcess: {
      key: "workProcess",
      label: "Work Process",
      description: "Step-by-step workflow cards.",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        {
          key: "steps",
          label: "Process Steps",
          kind: "objectArray",
          itemLabel: "Step",
          minItems: 1,
          itemFields: processStepItemFields,
        },
      ],
    },
    pricing: {
      key: "pricing",
      label: "Pricing Overview",
      description: "Pricing section header and package summaries.",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        {
          key: "tiers",
          label: "Pricing Tiers",
          kind: "objectArray",
          itemLabel: "Tier",
          itemFields: pricingTierSummaryItemFields,
        },
      ],
    },
    blogs: {
      key: "blogs",
      label: "Latest Blogs",
      description: "Editorial teaser section and featured post slugs.",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        { key: "cta", label: "Call to Action", kind: "ctaLink" },
        { key: "teaserSlugs", label: "Featured Post Slugs", kind: "stringList", itemLabel: "Slug" },
      ],
    },
    faqs: faqsSectionDescriptor(true),
    ctaVision: {
      key: "ctaVision",
      label: "Vision CTA Banner",
      description: "Bottom call-to-action encouraging visitors to book a consultation.",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "description", label: "Description", kind: "textarea", required: true },
        { key: "cta", label: "Call to Action", kind: "ctaLink", required: true },
      ],
    },
  },
};
