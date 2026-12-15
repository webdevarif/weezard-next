/**
 * @fileoverview Structured section descriptors for `blog`, `portfolio`, `reviews`, and `services` page templates.
 */

import {
  faqsSectionDescriptor,
  featureCardItemFields,
  imageRefArrayField,
  promoBannerSectionDescriptor,
  statMetricItemFields,
} from "./shared-fields";
import type { PageTemplateRegistryEntry } from "./types";

export const BLOG_TEMPLATE_REGISTRY: PageTemplateRegistryEntry = {
  key: "blog",
  defaultOrder: ["hero", "faqs"],
  sections: {
    hero: {
      key: "hero",
      label: "Blog Hero",
      kind: "object",
      fields: [
        { key: "badge", label: "Badge", kind: "text" },
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea", required: true },
        { key: "backgroundImage", label: "Background Image", kind: "imageRef" },
      ],
    },
    faqs: faqsSectionDescriptor(false),
  },
};

export const PORTFOLIO_TEMPLATE_REGISTRY: PageTemplateRegistryEntry = {
  key: "portfolio",
  defaultOrder: ["hero", "featuredSlides", "gridHeader"],
  sections: {
    hero: {
      key: "hero",
      label: "Portfolio Hero",
      kind: "object",
      fields: [
        { key: "badge", label: "Badge", kind: "text" },
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea", required: true },
      ],
    },
    featuredSlides: {
      key: "featuredSlides",
      label: "Featured Carousel Slides",
      description: "Highlighted projects rendered in the top portfolio hero carousel.",
      kind: "objectArray",
      itemLabel: "Slide",
      itemFields: [
        { key: "slug", label: "Project Slug", kind: "text", required: true },
        { key: "title", label: "Project Title", kind: "text", required: true },
        { key: "category", label: "Category", kind: "text", required: true },
        { key: "description", label: "Short Caption", kind: "text" },
        { key: "image", label: "Slide Image", kind: "imageRef", required: true },
      ],
    },
    gridHeader: {
      key: "gridHeader",
      label: "Portfolio Grid Header",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        {
          key: "categories",
          label: "Filter Categories",
          kind: "stringList",
          itemLabel: "Category",
        },
      ],
    },
  },
};

export const REVIEWS_TEMPLATE_REGISTRY: PageTemplateRegistryEntry = {
  key: "reviews",
  defaultOrder: ["hero", "counter", "testimonialsHeader", "faqs"],
  sections: {
    hero: {
      key: "hero",
      label: "Reviews Hero",
      kind: "object",
      fields: [
        { key: "badge", label: "Badge", kind: "text" },
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea", required: true },
        { key: "heroClientImage", label: "Hero Client Image", kind: "imageRef" },
        imageRefArrayField("avatars", "Client Avatars", "Avatar"),
      ],
    },
    counter: {
      key: "counter",
      label: "Reviews Counter Metrics",
      kind: "object",
      fields: [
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
    testimonialsHeader: {
      key: "testimonialsHeader",
      label: "Testimonials Grid Header",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        {
          key: "categories",
          label: "Filter Categories",
          kind: "stringList",
          itemLabel: "Category",
        },
      ],
    },
    faqs: faqsSectionDescriptor(false),
  },
};

export const SERVICES_TEMPLATE_REGISTRY: PageTemplateRegistryEntry = {
  key: "services",
  defaultOrder: [
    "hero",
    "coreServices",
    "whyChooseUs",
    "promoBanner",
    "pricing",
    "faqs",
  ],
  sections: {
    hero: {
      key: "hero",
      label: "Services Hero",
      kind: "object",
      fields: [
        { key: "badge", label: "Badge", kind: "text" },
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea", required: true },
        { key: "heroImage", label: "Hero Image", kind: "imageRef" },
        imageRefArrayField("floatingIcons", "Floating Icons", "Icon"),
      ],
    },
    coreServices: {
      key: "coreServices",
      label: "Core Services Showcase",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        imageRefArrayField("banners", "Showcase Banners", "Banner"),
      ],
    },
    whyChooseUs: {
      key: "whyChooseUs",
      label: "Why Choose Us",
      kind: "object",
      fields: [
        { key: "badge", label: "Badge", kind: "text" },
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "description", label: "Description", kind: "textarea" },
        { key: "cta", label: "Call to Action", kind: "ctaLink" },
        { key: "bannerImage", label: "Banner Image", kind: "imageRef" },
        {
          key: "items",
          label: "Feature Cards",
          kind: "objectArray",
          itemLabel: "Card",
          minItems: 1,
          itemFields: featureCardItemFields,
        },
      ],
    },
    promoBanner: promoBannerSectionDescriptor(),
    pricing: {
      key: "pricing",
      label: "Pricing Section Header",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
      ],
    },
    faqs: faqsSectionDescriptor(false),
  },
};
