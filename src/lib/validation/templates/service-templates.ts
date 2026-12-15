import { z } from "zod";
import { slugSchema } from "../cms";
import {
  comparisonRowSchema,
  ctaLinkSchema,
  faqItemSchema,
  featureCardSchema,
  imageRefSchema,
  pricingTierSummarySchema,
  processStepSchema,
  promoBannerSchema,
  safeAssetUrlSchema,
  safeHrefOrAssetSchema,
} from "./shared";

/**
 * Per-template Zod section schemas for the 3 canonical ServiceTemplate keys.
 */

const serviceTestimonialItemSchema = z.object({
  quote: z.string().min(1),
  authorName: z.string().min(1),
  authorRole: z.string().optional(),
  companyName: z.string().optional(),
  avatar: safeAssetUrlSchema.optional(),
  rating: z.number().min(1).max(5).default(5),
});

const serviceCaseStudyItemSchema = z.object({
  slug: z.string().optional(),
  title: z.string().min(1),
  category: z.string().optional(),
  summary: z.string().min(1),
  image: imageRefSchema.optional(),
  metrics: z.array(z.string()).default([]),
});

export const webDesignSectionsSchema = z.object({
  hero: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    highlightedTitle: z.string().optional(),
    subtitle: z.string().min(1),
    cta: ctaLinkSchema,
    heroImage: imageRefSchema.optional(),
    secondaryImage: imageRefSchema.optional(),
    arcImage: imageRefSchema.optional(),
    floatingPills: z.array(z.string().min(1)).optional(),
    badges: z.array(imageRefSchema).default([]),
  }),
  whyChooseUs: z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    cta: ctaLinkSchema.optional(),
    bannerImage: imageRefSchema.optional(),
    items: z.array(featureCardSchema).min(1),
  }),
  stepProcess: z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    cta: ctaLinkSchema.optional(),
    hoverBg: safeAssetUrlSchema.optional(),
    steps: z.array(processStepSchema).min(1),
  }),
  recentProjects: z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    projects: z
      .array(
        z.object({
          title: z.string().min(1),
          category: z.string().optional(),
          image: imageRefSchema,
          href: safeHrefOrAssetSchema.optional(),
        })
      )
      .min(1),
  }),
  packageBreakdown: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    description: z.string().optional(),
    cta: ctaLinkSchema.optional(),
    items: z.array(featureCardSchema).min(1),
  }),
  pricing: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    subtitle: z.string().optional(),
    tiers: z.array(pricingTierSummarySchema).min(1),
  }),
  comparisonTable: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    logo: safeAssetUrlSchema.optional(),
    rows: z.array(comparisonRowSchema).min(1),
  }),
  caseStudy: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    cta: ctaLinkSchema.optional(),
    items: z.array(serviceCaseStudyItemSchema).min(1),
  }),
  testimonials: z.object({
    title: z.string().min(1),
    cta: ctaLinkSchema.optional(),
    ratingImage: safeAssetUrlSchema.optional(),
    items: z.array(serviceTestimonialItemSchema).min(1),
  }),
  blogs: z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    items: z
      .array(
        z.object({
          slug: slugSchema,
          title: z.string().min(1),
          excerpt: z.string().optional(),
          image: imageRefSchema,
        })
      )
      .default([]),
  }),
  ctaForm: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    cta: ctaLinkSchema.optional(),
    image: imageRefSchema.optional(),
  }),
  faqs: z.object({
    title: z.string().min(1),
    items: z.array(faqItemSchema).min(1),
  }),
  conclusion: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    cta: ctaLinkSchema.optional(),
  }),
});

export const webDevelopmentSectionsSchema = z.object({
  hero: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    cta: ctaLinkSchema,
    images: z.array(imageRefSchema).default([]),
  }),
  features: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    items: z.array(featureCardSchema).min(1),
  }),
  stepProcess: z.object({
    title: z.string().min(1),
    cta: ctaLinkSchema.optional(),
    steps: z.array(processStepSchema).min(1),
  }),
  pricing: z.object({
    badge: z.string().optional(),
    hideBadge: z.boolean().optional(),
    title: z.string().min(1),
    subtitle: z.string().optional(),
    tiers: z.array(pricingTierSummarySchema).min(1),
  }),
  caseStudies: z.object({
    title: z.string().min(1),
    items: z.array(serviceCaseStudyItemSchema).min(1),
  }),
  testimonials: z.object({
    title: z.string().min(1),
    items: z.array(serviceTestimonialItemSchema).min(1),
  }),
  ctaBanner: promoBannerSchema,
  faqs: z.object({
    title: z.string().min(1),
    items: z.array(faqItemSchema).min(1),
  }),
  conclusion: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    cta: ctaLinkSchema.optional(),
  }),
});

export const digitalMarketingSectionsSchema = z.object({
  hero: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    cta: ctaLinkSchema,
    images: z.array(imageRefSchema).default([]),
  }),
  features: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    cta: ctaLinkSchema.optional(),
    items: z.array(featureCardSchema).min(1),
  }),
  stepProcess: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    cta: ctaLinkSchema.optional(),
    steps: z.array(processStepSchema).min(1),
  }),
  strategySteps: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    cta: ctaLinkSchema.optional(),
    steps: z.array(processStepSchema).min(1),
  }),
  pricing: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    subtitle: z.string().optional(),
    tiers: z.array(pricingTierSummarySchema).min(1),
  }),
  comparisonTable: z.object({
    title: z.string().min(1),
    rows: z.array(comparisonRowSchema).min(1),
  }),
  caseStudies: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    cta: ctaLinkSchema.optional(),
    tabs: z
      .array(
        z.object({
          tab: z.string().min(1),
          items: z.array(serviceCaseStudyItemSchema).min(1),
        })
      )
      .min(1),
  }),
  testimonials: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    items: z.array(serviceTestimonialItemSchema).min(1),
  }),
  blogs: z.object({
    title: z.string().min(1),
    items: z
      .array(
        z.object({
          slug: slugSchema,
          title: z.string().min(1),
          excerpt: z.string().optional(),
          image: imageRefSchema,
        })
      )
      .default([]),
  }),
  ctaBanner: promoBannerSchema,
  ctaForm: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
  }),
  faqs: z.object({
    title: z.string().min(1),
    items: z.array(faqItemSchema).min(1),
  }),
  conclusion: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    cta: ctaLinkSchema.optional(),
  }),
});
