import { z } from "zod";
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
  statMetricSchema,
} from "./shared";

/**
 * Per-template Zod section schemas for the 8 PageTemplate keys.
 */

export const homeSectionsSchema = z.object({
  hero: z.object({
    badge: z.string().min(1),
    headline: z.string().min(1),
    highlightedWord: z.string().optional(),
    subheadline: z.string().min(1),
    primaryCta: ctaLinkSchema,
    secondaryCta: ctaLinkSchema.optional(),
    heroImage: imageRefSchema,
    badges: z.array(imageRefSchema).default([]),
    floatingMetrics: z.array(statMetricSchema).default([]),
  }),
  results: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    description: z.string().optional(),
    bannerImage: imageRefSchema.optional(),
    metrics: z.array(statMetricSchema).min(1),
  }),
  coreServices: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    items: z
      .array(
        z.object({
          slug: z.string().min(1),
          title: z.string().min(1),
          description: z.string().min(1),
          image: imageRefSchema,
          href: safeHrefOrAssetSchema,
          features: z.array(z.string().trim().min(1)).optional(),
        })
      )
      .min(1),
  }),
  portfolio: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    cta: ctaLinkSchema.optional(),
    banners: z.array(imageRefSchema).default([]),
  }),
  testimonials: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    cta: ctaLinkSchema.optional(),
  }),
  workProcess: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    steps: z.array(processStepSchema).min(1),
  }),
  pricing: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    tiers: z.array(pricingTierSummarySchema).default([]),
  }),
  blogs: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    cta: ctaLinkSchema.optional(),
    teaserSlugs: z.array(z.string()).default([]),
  }),
  faqs: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    categories: z.array(z.string()).default([]),
    items: z.array(faqItemSchema).min(1),
  }),
  ctaVision: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    cta: ctaLinkSchema,
  }),
});

export const aboutUsSectionsSchema = z.object({
  hero: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    description: z.string().min(1),
    cta: ctaLinkSchema.optional(),
    images: z.array(imageRefSchema).default([]),
  }),
  counter: z.object({
    metrics: z.array(statMetricSchema).min(1),
  }),
  missionVision: z.object({
    mission: z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      icon: safeAssetUrlSchema.optional(),
    }),
    vision: z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      icon: safeAssetUrlSchema.optional(),
    }),
  }),
  whyChooseUs: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    items: z.array(featureCardSchema).min(1),
  }),
  ourApproach: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    steps: z.array(processStepSchema).min(1),
  }),
  promoBanner: promoBannerSchema,
  faqs: z.object({
    title: z.string().min(1),
    items: z.array(faqItemSchema).min(1),
  }),
});

export const contactUsSectionsSchema = z.object({
  hero: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    description: z.string().min(1),
  }),
  contactForm: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    bannerImage: imageRefSchema.optional(),
    email: z.string().email(),
    phone: z.string().optional(),
    address: z.string().optional(),
  }),
  whyChooseUs: z.object({
    title: z.string().min(1),
    bannerImage: imageRefSchema.optional(),
    items: z.array(featureCardSchema).min(1),
  }),
  globalReach: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    mapImage: imageRefSchema.optional(),
    locations: z
      .array(
        z.object({
          country: z.string().min(1),
          city: z.string().optional(),
          flag: safeAssetUrlSchema.optional(),
        })
      )
      .default([]),
  }),
  teamConnect: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    bannerImage: imageRefSchema.optional(),
    cta: ctaLinkSchema.optional(),
  }),
  promoBanner: promoBannerSchema,
  faqs: z.object({
    title: z.string().min(1),
    items: z.array(faqItemSchema).min(1),
  }),
});

export const pricingSectionsSchema = z.object({
  hero: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    accentImage: imageRefSchema.optional(),
    floatingImages: z.array(imageRefSchema).default([]),
  }),
  everyPackage: z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    photo: imageRefSchema.optional(),
    priceTag: imageRefSchema.optional(),
    items: z.array(z.string().min(1)).min(1),
  }),
  tiers: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    list: z.array(pricingTierSummarySchema).min(1),
  }),
  comparisonTable: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    rows: z.array(comparisonRowSchema).min(1),
  }),
  ctaBanner: promoBannerSchema,
  whyChoose: z.object({
    title: z.string().min(1),
    items: z.array(featureCardSchema).min(1),
  }),
  servicesHighlight: z.object({
    title: z.string().min(1),
    visual: imageRefSchema.optional(),
    items: z.array(featureCardSchema).min(1),
  }),
  solutions: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    items: z.array(featureCardSchema).min(1),
  }),
  customPlan: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    cta: ctaLinkSchema,
  }),
  readyToBuild: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    cta: ctaLinkSchema,
    bannerImage: imageRefSchema.optional(),
  }),
  limitedOffer: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    description: z.string().min(1),
    cta: ctaLinkSchema,
    priceTagImage: imageRefSchema.optional(),
  }),
  faqs: z.object({
    title: z.string().min(1),
    items: z.array(faqItemSchema).min(1),
  }),
});

export const blogSectionsSchema = z.object({
  hero: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    backgroundImage: imageRefSchema.optional(),
  }),
  faqs: z.object({
    title: z.string().min(1),
    items: z.array(faqItemSchema).min(1),
  }),
});

export const portfolioSectionsSchema = z.object({
  hero: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    subtitle: z.string().min(1),
  }),
  featuredSlides: z
    .array(
      z.object({
        slug: z.string().min(1),
        title: z.string().min(1),
        category: z.string().min(1),
        description: z.string().optional(),
        image: imageRefSchema,
      })
    )
    .default([]),
  gridHeader: z.object({
    title: z.string().min(1),
    categories: z.array(z.string()).default([]),
  }),
});

export const reviewsSectionsSchema = z.object({
  hero: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    heroClientImage: imageRefSchema.optional(),
    avatars: z.array(imageRefSchema).default([]),
  }),
  counter: z.object({
    metrics: z.array(statMetricSchema).min(1),
  }),
  testimonialsHeader: z.object({
    title: z.string().min(1),
    categories: z.array(z.string()).default([]),
  }),
  faqs: z.object({
    title: z.string().min(1),
    items: z.array(faqItemSchema).min(1),
  }),
});

export const servicesOverviewSectionsSchema = z.object({
  hero: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    heroImage: imageRefSchema.optional(),
    floatingIcons: z.array(imageRefSchema).default([]),
  }),
  coreServices: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
    banners: z.array(imageRefSchema).default([]),
  }),
  whyChooseUs: z.object({
    badge: z.string().optional(),
    title: z.string().min(1),
    description: z.string().optional(),
    cta: ctaLinkSchema.optional(),
    bannerImage: imageRefSchema.optional(),
    items: z.array(featureCardSchema).min(1),
  }),
  promoBanner: promoBannerSchema,
  pricing: z.object({
    title: z.string().min(1),
    subtitle: z.string().optional(),
  }),
  faqs: z.object({
    title: z.string().min(1),
    items: z.array(faqItemSchema).min(1),
  }),
});
