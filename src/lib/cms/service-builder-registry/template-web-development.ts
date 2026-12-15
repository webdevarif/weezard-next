/**
 * @fileoverview Structured section descriptors for the `web-development` ServiceTemplate.
 */

import {
  serviceCaseStudyItemFields,
  serviceConclusionSectionDescriptor,
  serviceCtaBannerSectionDescriptor,
  serviceFaqsSectionDescriptor,
  serviceFeatureCardItemFields,
  serviceImageRefArrayField,
  servicePricingTierItemFields,
  serviceProcessStepItemFields,
  serviceTestimonialItemFields,
} from "./shared-fields";
import type { ServiceTemplateRegistryEntry } from "./types";

export const WEB_DEVELOPMENT_TEMPLATE_REGISTRY: ServiceTemplateRegistryEntry = {
  key: "web-development",
  defaultOrder: [
    "hero",
    "features",
    "stepProcess",
    "pricing",
    "caseStudies",
    "testimonials",
    "ctaBanner",
    "faqs",
    "conclusion",
  ],
  sections: {
    hero: {
      key: "hero",
      label: "Web Development Hero",
      description: "Hero headline, CTA button, and showcase visuals.",
      kind: "object",
      fields: [
        { key: "badge", label: "Badge", kind: "text" },
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea", required: true },
        { key: "cta", label: "Call to Action", kind: "ctaLink", required: true },
        serviceImageRefArrayField("images", "Hero Showcase Images", "Image"),
      ],
    },
    features: {
      key: "features",
      label: "Engineering Features",
      description: "Core technical capabilities and value propositions.",
      kind: "object",
      fields: [
        { key: "title", label: "Section Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        {
          key: "items",
          label: "Feature Cards",
          kind: "objectArray",
          itemLabel: "Feature",
          minItems: 1,
          itemFields: serviceFeatureCardItemFields,
        },
      ],
    },
    stepProcess: {
      key: "stepProcess",
      label: "Development Process",
      description: "Ordered engineering delivery phases.",
      kind: "object",
      fields: [
        { key: "title", label: "Section Title", kind: "text", required: true },
        { key: "cta", label: "Call to Action", kind: "ctaLink" },
        {
          key: "steps",
          label: "Process Steps",
          kind: "objectArray",
          itemLabel: "Step",
          minItems: 1,
          itemFields: serviceProcessStepItemFields,
        },
      ],
    },
    pricing: {
      key: "pricing",
      label: "Pricing Packages",
      description: "Transparent service tiers and included engineering features.",
      kind: "object",
      fields: [
        { key: "badge", label: "Badge", kind: "text", placeholder: "Web Development Pricing" },
        { key: "hideBadge", label: "Hide Badge", kind: "boolean" },
        { key: "title", label: "Section Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        {
          key: "tiers",
          label: "Pricing Tiers",
          kind: "objectArray",
          itemLabel: "Tier",
          minItems: 1,
          itemFields: servicePricingTierItemFields,
        },
      ],
    },
    caseStudies: {
      key: "caseStudies",
      label: "Case Studies & Impact",
      description: "Problem, solution, and result cards highlighting engineering impact.",
      kind: "object",
      fields: [
        { key: "title", label: "Section Title", kind: "text", required: true },
        {
          key: "items",
          label: "Case Studies",
          kind: "objectArray",
          itemLabel: "Case Study",
          minItems: 1,
          itemFields: serviceCaseStudyItemFields,
        },
      ],
    },
    testimonials: {
      key: "testimonials",
      label: "Client Testimonials",
      description: "Verified client feedback on web development engagements.",
      kind: "object",
      fields: [
        { key: "title", label: "Section Title", kind: "text", required: true },
        {
          key: "items",
          label: "Testimonials",
          kind: "objectArray",
          itemLabel: "Testimonial",
          minItems: 1,
          itemFields: serviceTestimonialItemFields,
        },
      ],
    },
    ctaBanner: serviceCtaBannerSectionDescriptor(),
    faqs: serviceFaqsSectionDescriptor(),
    conclusion: serviceConclusionSectionDescriptor(),
  },
};
