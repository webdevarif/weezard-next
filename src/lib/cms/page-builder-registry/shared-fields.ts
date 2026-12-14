/**
 * @fileoverview Reusable field descriptor builders matching `src/lib/validation/templates/shared.ts`.
 */

import type {
  FieldDescriptor,
  ObjectArrayFieldDescriptor,
  SectionDescriptor,
} from "./types";

export const statMetricItemFields: FieldDescriptor[] = [
  { key: "label", label: "Label", kind: "text", required: true, placeholder: "Projects Delivered" },
  { key: "value", label: "Value", kind: "text", required: true, placeholder: "250+" },
  { key: "suffix", label: "Suffix", kind: "text", placeholder: "+" },
  { key: "description", label: "Description", kind: "textarea" },
  { key: "icon", label: "Icon Path or Name", kind: "url", mediaPicker: true },
];

export const featureCardItemFields: FieldDescriptor[] = [
  { key: "title", label: "Title", kind: "text", required: true },
  { key: "description", label: "Description", kind: "textarea", required: true },
  { key: "icon", label: "Icon Name or Path", kind: "text" },
  { key: "image", label: "Card Image", kind: "url", mediaPicker: true },
];

export const processStepItemFields: FieldDescriptor[] = [
  { key: "step", label: "Step Number / Label", kind: "text", placeholder: "1" },
  { key: "title", label: "Title", kind: "text", required: true },
  { key: "description", label: "Description", kind: "textarea", required: true },
  { key: "image", label: "Step Image", kind: "url", mediaPicker: true },
  { key: "highlights", label: "Highlights", kind: "stringList", itemLabel: "Highlight" },
];

export const faqItemFields: FieldDescriptor[] = [
  { key: "id", label: "Custom ID (optional)", kind: "text" },
  { key: "category", label: "Category", kind: "text", placeholder: "General" },
  { key: "question", label: "Question", kind: "text", required: true },
  { key: "answer", label: "Answer", kind: "textarea", required: true },
];

export const pricingTierSummaryItemFields: FieldDescriptor[] = [
  { key: "slug", label: "Slug", kind: "text", placeholder: "starter" },
  { key: "name", label: "Tier Name", kind: "text", required: true },
  { key: "badge", label: "Badge", kind: "text", placeholder: "Most Popular" },
  { key: "description", label: "Description", kind: "textarea" },
  { key: "priceDisplay", label: "Price Display", kind: "text", required: true, placeholder: "$99" },
  { key: "billingLabel", label: "Billing Label", kind: "text", placeholder: "/month" },
  { key: "features", label: "Included Features", kind: "stringList", itemLabel: "Feature" },
  { key: "ctaLabel", label: "CTA Label", kind: "text", placeholder: "Get Started" },
  { key: "ctaHref", label: "CTA URL", kind: "url", placeholder: "/contact-us" },
  { key: "isHighlighted", label: "Highlight Tier", kind: "boolean" },
];

export const comparisonRowItemFields: FieldDescriptor[] = [
  { key: "feature", label: "Feature Name", kind: "text", required: true },
  { key: "weezard", label: "Weezard", kind: "booleanOrText", required: true, defaultValue: true },
  { key: "freelancer", label: "Freelancer", kind: "booleanOrText", defaultValue: false },
  { key: "agency", label: "Agency", kind: "booleanOrText", defaultValue: false },
  { key: "others", label: "Others", kind: "booleanOrText" },
];

export const promoBannerFields: FieldDescriptor[] = [
  { key: "title", label: "Title", kind: "text", required: true },
  { key: "subtitle", label: "Subtitle", kind: "text" },
  { key: "description", label: "Description", kind: "textarea" },
  { key: "cta", label: "Call to Action", kind: "ctaLink" },
  { key: "image", label: "Banner Image", kind: "url", mediaPicker: true },
];

export function imageRefArrayField(
  key: string,
  label: string,
  itemLabel = "Image"
): ObjectArrayFieldDescriptor {
  return {
    key,
    label,
    kind: "objectArray",
    itemKind: "imageRef",
    itemLabel,
  };
}

export function faqsSectionDescriptor(withSubtitleAndCategories = false): SectionDescriptor {
  const fields: FieldDescriptor[] = [
    { key: "title", label: "Section Title", kind: "text", required: true },
  ];
  if (withSubtitleAndCategories) {
    fields.push(
      { key: "subtitle", label: "Subtitle", kind: "textarea" },
      { key: "categories", label: "Filter Categories", kind: "stringList", itemLabel: "Category" }
    );
  }
  fields.push({
    key: "items",
    label: "FAQ Items",
    kind: "objectArray",
    itemLabel: "FAQ",
    minItems: 1,
    itemFields: faqItemFields,
  });

  return {
    key: "faqs",
    label: "FAQs Section",
    description: "Frequently asked questions displayed in an interactive accordion.",
    kind: "object",
    fields,
  };
}

export function promoBannerSectionDescriptor(
  key = "promoBanner",
  label = "Promo Banner"
): SectionDescriptor {
  return {
    key,
    label,
    description: "Promotional call-to-action banner block.",
    kind: "object",
    fields: promoBannerFields,
  };
}
