/**
 * @fileoverview Reusable field and section descriptor builders aligned with `src/lib/validation/templates/service-templates.ts`.
 */

import type {
  BuilderFieldDescriptor,
  BuilderSectionDescriptor,
  ObjectArrayFieldDescriptor,
} from "./types";

export const serviceFeatureCardItemFields: BuilderFieldDescriptor[] = [
  { key: "title", label: "Title", kind: "text", required: true },
  { key: "description", label: "Description", kind: "textarea", required: true },
  { key: "icon", label: "Icon Image", kind: "url", mediaPicker: true },
  { key: "image", label: "Card Image", kind: "url", mediaPicker: true },
];

export const serviceProcessStepItemFields: BuilderFieldDescriptor[] = [
  { key: "step", label: "Step Number / Label", kind: "text", placeholder: "1" },
  { key: "title", label: "Title", kind: "text", required: true },
  { key: "description", label: "Description", kind: "textarea", required: true },
  { key: "image", label: "Step Image", kind: "url", mediaPicker: true },
  { key: "highlights", label: "Highlights", kind: "stringList", itemLabel: "Highlight" },
];

export const servicePricingTierItemFields: BuilderFieldDescriptor[] = [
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

export const serviceComparisonRowItemFields: BuilderFieldDescriptor[] = [
  { key: "feature", label: "Feature Name", kind: "text", required: true },
  { key: "weezard", label: "Weezard", kind: "booleanOrText", required: true, defaultValue: true },
  { key: "freelancer", label: "Freelancer", kind: "booleanOrText", defaultValue: false },
  { key: "agency", label: "Agency", kind: "booleanOrText", defaultValue: false },
  { key: "others", label: "Others", kind: "booleanOrText" },
];

export const serviceCaseStudyItemFields: BuilderFieldDescriptor[] = [
  { key: "slug", label: "Slug", kind: "text", placeholder: "case-study-1" },
  { key: "title", label: "Title", kind: "text", required: true },
  { key: "category", label: "Category", kind: "text", placeholder: "Website Design" },
  { key: "summary", label: "Summary", kind: "textarea", required: true },
  { key: "image", label: "Preview Image", kind: "imageRef" },
  { key: "metrics", label: "Impact Metrics", kind: "stringList", itemLabel: "Metric" },
];

export const serviceTestimonialItemFields: BuilderFieldDescriptor[] = [
  { key: "quote", label: "Quote", kind: "textarea", required: true },
  { key: "authorName", label: "Author Name", kind: "text", required: true },
  { key: "authorRole", label: "Author Role", kind: "text" },
  { key: "companyName", label: "Company Name", kind: "text" },
  { key: "avatar", label: "Author Avatar", kind: "url", mediaPicker: true },
  { key: "rating", label: "Rating (1-5)", kind: "number", defaultValue: 5, placeholder: "5" },
];

export const serviceBlogItemFields: BuilderFieldDescriptor[] = [
  { key: "slug", label: "Post Slug", kind: "text", required: true },
  { key: "title", label: "Post Title", kind: "text", required: true },
  { key: "excerpt", label: "Excerpt", kind: "textarea" },
  { key: "image", label: "Cover Image", kind: "imageRef", required: true },
];

export const serviceFaqItemFields: BuilderFieldDescriptor[] = [
  { key: "id", label: "Custom ID (optional)", kind: "text" },
  { key: "category", label: "Category", kind: "text", placeholder: "General" },
  { key: "question", label: "Question", kind: "text", required: true },
  { key: "answer", label: "Answer", kind: "textarea", required: true },
];

export function serviceImageRefArrayField(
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

export function serviceFaqsSectionDescriptor(): BuilderSectionDescriptor {
  return {
    key: "faqs",
    label: "FAQs Section",
    description: "Frequently asked questions displayed in an interactive accordion.",
    kind: "object",
    fields: [
      { key: "title", label: "Section Title", kind: "text", required: true },
      {
        key: "items",
        label: "FAQ Items",
        kind: "objectArray",
        itemLabel: "FAQ",
        minItems: 1,
        itemFields: serviceFaqItemFields,
      },
    ],
  };
}

export function serviceCtaBannerSectionDescriptor(): BuilderSectionDescriptor {
  return {
    key: "ctaBanner",
    label: "CTA Banner",
    description: "Mid-page promotional call-to-action banner block.",
    kind: "object",
    fields: [
      { key: "title", label: "Title", kind: "text", required: true },
      { key: "subtitle", label: "Subtitle", kind: "text" },
      { key: "description", label: "Description", kind: "textarea" },
      { key: "cta", label: "Call to Action", kind: "ctaLink" },
      { key: "image", label: "Banner Image", kind: "url", mediaPicker: true },
    ],
  };
}

export function serviceConclusionSectionDescriptor(): BuilderSectionDescriptor {
  return {
    key: "conclusion",
    label: "Conclusion CTA",
    description: "Closing summary and conversion call-to-action at the bottom of the service page.",
    kind: "object",
    fields: [
      { key: "title", label: "Title", kind: "text", required: true },
      { key: "description", label: "Description", kind: "textarea", required: true },
      { key: "cta", label: "Call to Action", kind: "ctaLink" },
    ],
  };
}
