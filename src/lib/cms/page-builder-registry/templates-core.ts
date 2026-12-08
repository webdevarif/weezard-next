/**
 * @fileoverview Structured section descriptors for `about-us` and `contact-us` page templates.
 */

import {
  faqsSectionDescriptor,
  featureCardItemFields,
  imageRefArrayField,
  processStepItemFields,
  promoBannerSectionDescriptor,
  statMetricItemFields,
} from "./shared-fields";
import type { PageTemplateRegistryEntry } from "./types";

export const ABOUT_US_TEMPLATE_REGISTRY: PageTemplateRegistryEntry = {
  key: "about-us",
  defaultOrder: [
    "hero",
    "counter",
    "missionVision",
    "whyChooseUs",
    "ourApproach",
    "promoBanner",
    "faqs",
  ],
  sections: {
    hero: {
      key: "hero",
      label: "About Hero",
      kind: "object",
      fields: [
        { key: "badge", label: "Badge", kind: "text" },
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "description", label: "Description", kind: "textarea", required: true },
        { key: "cta", label: "Call to Action", kind: "ctaLink" },
        imageRefArrayField("images", "Hero Images", "Image"),
      ],
    },
    counter: {
      key: "counter",
      label: "Counter Metrics",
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
    missionVision: {
      key: "missionVision",
      label: "Mission & Vision",
      kind: "object",
      fields: [
        {
          key: "mission",
          label: "Mission",
          kind: "object",
          required: true,
          fields: [
            { key: "title", label: "Title", kind: "text", required: true },
            { key: "description", label: "Description", kind: "textarea", required: true },
            { key: "icon", label: "Icon Image", kind: "url", mediaPicker: true },
          ],
        },
        {
          key: "vision",
          label: "Vision",
          kind: "object",
          required: true,
          fields: [
            { key: "title", label: "Title", kind: "text", required: true },
            { key: "description", label: "Description", kind: "textarea", required: true },
            { key: "icon", label: "Icon Image", kind: "url", mediaPicker: true },
          ],
        },
      ],
    },
    whyChooseUs: {
      key: "whyChooseUs",
      label: "Why Choose Us",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        {
          key: "items",
          label: "Feature Cards",
          kind: "objectArray",
          itemLabel: "Feature",
          minItems: 1,
          itemFields: featureCardItemFields,
        },
      ],
    },
    ourApproach: {
      key: "ourApproach",
      label: "Our Approach",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        {
          key: "steps",
          label: "Approach Steps",
          kind: "objectArray",
          itemLabel: "Step",
          minItems: 1,
          itemFields: processStepItemFields,
        },
      ],
    },
    promoBanner: promoBannerSectionDescriptor(),
    faqs: faqsSectionDescriptor(false),
  },
};

export const CONTACT_US_TEMPLATE_REGISTRY: PageTemplateRegistryEntry = {
  key: "contact-us",
  defaultOrder: [
    "hero",
    "contactForm",
    "whyChooseUs",
    "globalReach",
    "teamConnect",
    "promoBanner",
    "faqs",
  ],
  sections: {
    hero: {
      key: "hero",
      label: "Contact Hero",
      kind: "object",
      fields: [
        { key: "badge", label: "Badge", kind: "text" },
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "description", label: "Description", kind: "textarea", required: true },
      ],
    },
    contactForm: {
      key: "contactForm",
      label: "Contact Form & Details",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "subtitle", label: "Subtitle", kind: "textarea" },
        { key: "bannerImage", label: "Banner Image", kind: "imageRef" },
        { key: "email", label: "Contact Email", kind: "text", required: true, placeholder: "hello@weezard.co" },
        { key: "phone", label: "Phone Number", kind: "text" },
        { key: "address", label: "Address / Coverage", kind: "text" },
      ],
    },
    whyChooseUs: {
      key: "whyChooseUs",
      label: "What Happens Next / Why Choose Us",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "bannerImage", label: "Banner Image", kind: "imageRef" },
        {
          key: "items",
          label: "Cards",
          kind: "objectArray",
          itemLabel: "Card",
          minItems: 1,
          itemFields: featureCardItemFields,
        },
      ],
    },
    globalReach: {
      key: "globalReach",
      label: "Global Reach",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "description", label: "Description", kind: "textarea", required: true },
        { key: "mapImage", label: "World Map Image", kind: "imageRef" },
        {
          key: "locations",
          label: "Locations",
          kind: "objectArray",
          itemLabel: "Location",
          itemFields: [
            { key: "country", label: "Country", kind: "text", required: true },
            { key: "city", label: "City", kind: "text" },
            { key: "flag", label: "Flag Image", kind: "url", mediaPicker: true },
          ],
        },
      ],
    },
    teamConnect: {
      key: "teamConnect",
      label: "Team Connect",
      kind: "object",
      fields: [
        { key: "title", label: "Title", kind: "text", required: true },
        { key: "description", label: "Description", kind: "textarea", required: true },
        { key: "bannerImage", label: "Banner Image", kind: "imageRef" },
        { key: "cta", label: "Call to Action", kind: "ctaLink" },
      ],
    },
    promoBanner: promoBannerSectionDescriptor(),
    faqs: faqsSectionDescriptor(false),
  },
};
