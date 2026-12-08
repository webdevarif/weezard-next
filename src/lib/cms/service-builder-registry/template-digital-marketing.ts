/**
 * @fileoverview Structured section descriptors for the `digital-marketing` ServiceTemplate.
 */

import {
  serviceBlogItemFields,
  serviceCaseStudyItemFields,
  serviceComparisonRowItemFields,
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

export const DIGITAL_MARKETING_TEMPLATE_REGISTRY: ServiceTemplateRegistryEntry = {
  key: "digital-marketing",
  defaultOrder: [
    "hero",
    "features",
    "stepProcess",
    "strategySteps",
    "pricing",
    "comparisonTable",
    "caseStudies",
    "testimonials",
    "blogs",
    "ctaBanner",
    "ctaForm",
    "faqs",
    "conclusion",
  ],
  sections: {
    hero: {
      key: "hero",
      label: "Digital Marketing Hero",
      description: "Hero headline, audit CTA, and growth illustration visuals.",
      kind: "object",
      fields: [
        { key: "badge", label: "Badge", kind: "text" },
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea", required: true },
        { key: "cta", label: "Call to Action", kind: "ctaLink", required: true },
        serviceImageRefArrayField("images", "Hero Images", "Image"),
      ],
    },
    features: {
      key: "features",
      label: "Why Digital Marketing Matters",
      description: "Benefit cards highlighting local search, social, and conversion impact.",
      kind: "object",
      fields: [
        { key: "title", label: "Section Title", kind: "text", required: true },
        {
          key: "items",
          label: "Benefit Cards",
          kind: "objectArray",
          itemLabel: "Benefit",
          minItems: 1,
          itemFields: serviceFeatureCardItemFields,
        },
      ],
    },
    stepProcess: {
      key: "stepProcess",
      label: "Included Marketing Services",
      description: "Ordered list of included SEO, ads, content, and analytics services.",
      kind: "object",
      fields: [
        { key: "title", label: "Section Title", kind: "text", required: true },
        {
          key: "steps",
          label: "Service Deliverables",
          kind: "objectArray",
          itemLabel: "Deliverable",
          minItems: 1,
          itemFields: serviceProcessStepItemFields,
        },
      ],
    },
    strategySteps: {
      key: "strategySteps",
      label: "Marketing Strategy Steps",
      description: "Step-by-step framework explaining how campaigns are planned and optimized.",
      kind: "object",
      fields: [
        { key: "title", label: "Section Title", kind: "text", required: true },
        {
          key: "steps",
          label: "Strategy Steps",
          kind: "objectArray",
          itemLabel: "Step",
          minItems: 1,
          itemFields: serviceProcessStepItemFields,
        },
      ],
    },
    pricing: {
      key: "pricing",
      label: "Marketing Packages",
      description: "Monthly growth tiers and included deliverables.",
      kind: "object",
      fields: [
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
    comparisonTable: {
      key: "comparisonTable",
      label: "Comparison Table",
      description: "Feature comparison across Weezard, freelancers, and traditional agencies.",
      kind: "object",
      fields: [
        { key: "title", label: "Section Title", kind: "text", required: true },
        {
          key: "rows",
          label: "Comparison Rows",
          kind: "objectArray",
          itemLabel: "Row",
          minItems: 1,
          itemFields: serviceComparisonRowItemFields,
        },
      ],
    },
    caseStudies: {
      key: "caseStudies",
      label: "Tabbed Case Studies",
      description: "Interactive tabs (e.g. Problem, What We Did, Result) with case study entries.",
      kind: "object",
      fields: [
        { key: "title", label: "Section Title", kind: "text", required: true },
        {
          key: "tabs",
          label: "Case Study Tabs",
          kind: "objectArray",
          itemLabel: "Tab",
          minItems: 1,
          itemFields: [
            {
              key: "tab",
              label: "Tab Label",
              kind: "text",
              required: true,
              placeholder: "Problem",
            },
            {
              key: "items",
              label: "Tab Case Studies",
              kind: "objectArray",
              itemLabel: "Case Study",
              minItems: 1,
              itemFields: serviceCaseStudyItemFields,
            },
          ],
        },
      ],
    },
    testimonials: {
      key: "testimonials",
      label: "Client Testimonials",
      description: "Client reviews and growth outcomes.",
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
    blogs: {
      key: "blogs",
      label: "Growth Guides & Blogs",
      description: "Curated digital marketing articles displayed on the service page.",
      kind: "object",
      fields: [
        { key: "title", label: "Section Title", kind: "text", required: true },
        {
          key: "items",
          label: "Articles",
          kind: "objectArray",
          itemLabel: "Article",
          itemFields: serviceBlogItemFields,
        },
      ],
    },
    ctaBanner: serviceCtaBannerSectionDescriptor(),
    ctaForm: {
      key: "ctaForm",
      label: "Marketing Audit Form",
      description: "Consultation and free marketing audit lead form header.",
      kind: "object",
      fields: [
        { key: "title", label: "Section Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
      ],
    },
    faqs: serviceFaqsSectionDescriptor(),
    conclusion: serviceConclusionSectionDescriptor(),
  },
};
