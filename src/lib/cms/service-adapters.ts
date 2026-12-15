/**
 * @fileoverview Typed CMS service adapters for converting validated `Service.sections` JSON
 * and `heroImageUrl` into props expected by the 3 service templates (`web-design`,
 * `web-development`, `digital-marketing`).
 */

import type { Metadata } from "next";
import type { StaticImageData } from "next/image";
import { z } from "zod";
import { generatePageMetadata } from "@/lib/metadata/base";
import type { PublicServiceResult } from "./public-readers";
import {
  adaptFaqData,
  adaptPricingTiers,
  adaptPromoBanner,
  type ComparisonRowInput,
  type PromoBannerAdaptedProps,
} from "./page-adapters";
import {
  digitalMarketingSectionsSchema,
  webDesignSectionsSchema,
  webDevelopmentSectionsSchema,
} from "@/lib/validation/templates/service-templates";
import type {
  CellValue,
  ComparisonRowData,
  StatusType,
} from "@/app/[locale]/(frontend)/services/web-design/sections/comparison-table/data";
import { COMPARISON_ROWS as WEB_DESIGN_DEFAULT_COMPARISON_ROWS } from "@/app/[locale]/(frontend)/services/web-design/sections/comparison-table/data";
import type { CaseStudyItem as WebDesignCaseStudyItem } from "@/app/[locale]/(frontend)/services/web-design/sections/case-study/data";
import { CASE_STUDIES as WEB_DESIGN_DEFAULT_CASE_STUDIES } from "@/app/[locale]/(frontend)/services/web-design/sections/case-study/data";
import type { TestimonialItem as WebDesignTestimonialItem } from "@/app/[locale]/(frontend)/services/web-design/sections/testimonials/data";
import { TESTIMONIALS as WEB_DESIGN_DEFAULT_TESTIMONIALS } from "@/app/[locale]/(frontend)/services/web-design/sections/testimonials/data";
import type { BlogItem as WebDesignBlogItem } from "@/app/[locale]/(frontend)/services/web-design/sections/blogs/data";
import { BLOG_POSTS as WEB_DESIGN_DEFAULT_BLOGS } from "@/app/[locale]/(frontend)/services/web-design/sections/blogs/data";
import type { StepItemData as WebDesignStepItem } from "@/app/[locale]/(frontend)/services/web-design/sections/step-process/types";
import { webDevelopmentData } from "@/app/[locale]/(frontend)/services/web-development/content";
import { digitalMarketingData } from "@/app/[locale]/(frontend)/services/digital-marketing/content";
import type { BlogArticleItem as DigitalMarketingBlogItem } from "@/app/[locale]/(frontend)/services/digital-marketing/sections/blogs/components/BlogCard";
import type { CaseStudiesSectionData as DigitalMarketingCaseStudiesData } from "@/app/[locale]/(frontend)/services/digital-marketing/sections/case-studies/data/caseStudiesData";
import type { ProcessItemData as DigitalMarketingProcessItem } from "@/app/[locale]/(frontend)/services/digital-marketing/sections/step-process/components/ProcessCard";
import type { IconType as DigitalMarketingProcessIconType } from "@/app/[locale]/(frontend)/services/digital-marketing/sections/step-process/components/ProcessCardIcon";
import type { StrategySectionData as DigitalMarketingStrategyData } from "@/app/[locale]/(frontend)/services/digital-marketing/sections/recent-projects/data/strategySteps";
import type { TestimonialsSectionData as DigitalMarketingTestimonialsData } from "@/app/[locale]/(frontend)/services/digital-marketing/sections/testimonials/data/testimonialsData";
import type { FaqDataProps } from "@/app/[locale]/components/sections/Faq/types";
import type { PricingSectionDataProps } from "@/app/[locale]/components/sections/Pricing/types";

export type WebDesignSections = z.infer<typeof webDesignSectionsSchema>;
export type WebDevelopmentSections = z.infer<typeof webDevelopmentSectionsSchema>;
export type DigitalMarketingSections = z.infer<
  typeof digitalMarketingSectionsSchema
>;

function parseServiceSections<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  sections?: Record<string, unknown>
): z.infer<TSchema> | null {
  if (!sections) return null;
  const parsed = schema.safeParse(sections);
  return parsed.success ? (parsed.data as z.infer<TSchema>) : null;
}

/**
 * Strips leading slashes and rejects protocol schemes or backslashes so blog links
 * always resolve under `/blog/<slug>` and cannot become protocol-relative external links.
 */
function sanitizeBlogSlug(rawSlug: string): string {
  const stripped = rawSlug.trim().replace(/^\/+/, "");
  if (
    !stripped ||
    stripped.includes("\\") ||
    /^[a-z][a-z0-9+.-]*:/i.test(stripped)
  ) {
    return "";
  }
  return stripped;
}

/**
 * Resolves the effective hero image URL with precedence:
 * `heroImageUrl ?? heroSectionImage ?? fallbackImage`.
 */
export function resolveHeroImageUrl(
  heroImageUrl?: string | null,
  heroSectionImage?: string | null,
  fallbackImage?: string
): string | undefined {
  if (heroImageUrl && heroImageUrl.trim()) {
    return heroImageUrl.trim();
  }
  if (heroSectionImage && heroSectionImage.trim()) {
    return heroSectionImage.trim();
  }
  return fallbackImage;
}

/**
 * Builds Next.js Metadata for a `PublicServiceResult` using SEO fields and `heroImageUrl`.
 */
export function buildServiceMetadata(
  service: PublicServiceResult,
  locale: string
): Metadata {
  return generatePageMetadata(
    {
      title: service.seoTitle || service.title,
      description: service.seoDescription || service.shortDescription,
      path: `/services/${service.slug}`,
      image: service.heroImageUrl ?? undefined,
    },
    locale
  );
}

const WARNING_PATTERN =
  /\b(varies|basic|1-2|2-3|unpredictable|sometimes|limited to|long-term)\b/i;
const CROSS_PATTERN =
  /\b(not |none|never|no |skipped|limited templates|hidden|generic|rarely|requires|keyword|rigid|inconsistent|unclear|mostly large)\b/i;

function mapComparisonCell(
  value: boolean | string | undefined,
  column: "weezard" | "freelancer" | "agency",
  fallbackCell?: CellValue
): CellValue {
  if (value === undefined) {
    return fallbackCell ?? (column === "weezard" ? { type: "check" } : { type: "cross" });
  }
  if (typeof value === "boolean") {
    return value
      ? { type: "check", text: column === "weezard" ? "Included" : undefined }
      : { type: "cross", text: column === "weezard" ? "Not included" : undefined };
  }
  const text = value.trim();
  if (!text) {
    return fallbackCell ?? { type: "cross" };
  }
  if (column === "weezard") {
    return { type: "check", text };
  }
  let type: StatusType = "check";
  if (CROSS_PATTERN.test(text)) {
    type = "cross";
  } else if (WARNING_PATTERN.test(text)) {
    type = "warning";
  }
  return { type, text };
}

/**
 * Converts normalized `comparisonRowSchema[]` (`boolean | string`) into `ComparisonRowData[]`.
 */
export function adaptComparisonRows(
  rows: ComparisonRowInput[] | undefined,
  fallbackRows: ComparisonRowData[] = WEB_DESIGN_DEFAULT_COMPARISON_ROWS
): ComparisonRowData[] {
  if (!rows || rows.length === 0) {
    return fallbackRows;
  }

  return rows.map((row, idx) => {
    const matchingFallback =
      fallbackRows.find(
        (f) => f.feature.toLowerCase() === row.feature.toLowerCase()
      ) ?? fallbackRows[idx];

    return {
      feature: row.feature,
      weezard: mapComparisonCell(
        row.weezard,
        "weezard",
        matchingFallback?.weezard
      ),
      freelancers: mapComparisonCell(
        row.freelancer ?? row.others,
        "freelancer",
        matchingFallback?.freelancers
      ),
      otherAgencies: mapComparisonCell(
        row.agency ?? row.others,
        "agency",
        matchingFallback?.otherAgencies
      ),
    };
  });
}

// ============================================================================
// 1. Web Design Template Adapter
// ============================================================================

export interface AdaptedWebDesignData {
  hero: {
    badge?: string;
    title?: string;
    highlightedTitle?: string;
    subtitle?: string;
    cta?: { label: string; href: string };
    heroImage?: StaticImageData | string;
    heroImageAlt?: string;
    secondaryImage?: StaticImageData | string;
    secondaryImageAlt?: string;
    arcImage?: StaticImageData | string;
    floatingPills?: string[];
    badges?: Array<{ src: StaticImageData | string; alt?: string }>;
  };
  whyChooseUs: {
    title: string;
    description?: string;
    cta?: { label: string; href: string };
    bannerImage?: StaticImageData | string;
    items: Array<{
      title: string;
      description: string;
      icon?: string;
    }>;
  };
  stepProcess: {
    title: string;
    description?: string;
    cta?: { label: string; href: string };
    hoverBg?: StaticImageData | string;
    steps: WebDesignStepItem[];
  };
  recentProjects: {
    title: string;
    description?: string;
    projects: Array<{
      id: string;
      title: string;
      category?: string;
      image: StaticImageData | string;
      alt: string;
      href?: string;
    }>;
  };
  packageBreakdown: {
    badge?: string;
    title: string;
    description?: string;
    cta?: { label: string; href: string };
    items: Array<{
      title: string;
      desc: string;
    }>;
  };
  pricing: PricingSectionDataProps;
  comparisonTable: {
    header: { title: string; subtitle?: string };
    logo?: StaticImageData | string;
    rows: ComparisonRowData[];
  };
  caseStudy: {
    title: string;
    subtitle?: string;
    cta?: { label: string; href: string };
    items: WebDesignCaseStudyItem[];
  };
  testimonials: {
    title: string;
    cta?: { label: string; href: string };
    ratingImage?: StaticImageData | string;
    items: WebDesignTestimonialItem[];
  };
  blogs: {
    title: string;
    description?: string;
    items: WebDesignBlogItem[];
  };
  ctaForm: {
    title: string;
    subtitle?: string;
    cta?: { label: string; href: string };
    image?: StaticImageData | string;
    imageAlt?: string;
  };
  faqs: FaqDataProps;
  conclusion: {
    title: string;
    description: string;
    cta?: { label: string; href: string };
  };
}

export function adaptWebDesignSections(
  sections: Record<string, unknown> | undefined,
  heroImageUrl: string | null | undefined,
  defaultPricing: PricingSectionDataProps,
  defaultFaqs: FaqDataProps
): AdaptedWebDesignData | null {
  const cms = parseServiceSections(webDesignSectionsSchema, sections);
  if (!cms) return null;

  const resolvedHeroImage = resolveHeroImageUrl(
    heroImageUrl,
    cms.hero.heroImage?.src
  );

  const stepProcessSteps: WebDesignStepItem[] = cms.stepProcess.steps.map(
    (s, idx) => ({
      stepNumber:
        typeof s.step === "number"
          ? s.step
          : Number.parseInt(String(s.step ?? idx + 1), 10) || idx + 1,
      title: s.title,
      description: s.description,
    })
  );

  const mappedCaseStudies: WebDesignCaseStudyItem[] = cms.caseStudy.items.map(
    (item, idx) => {
      const fallback =
        WEB_DESIGN_DEFAULT_CASE_STUDIES[
          idx % WEB_DESIGN_DEFAULT_CASE_STUDIES.length
        ];
      return {
        id: item.slug || fallback?.id || `case-study-${idx + 1}`,
        badgeTitle: item.title || fallback?.badgeTitle || `Case Study-${idx + 1}`,
        date: item.category || fallback?.date || "Case Study",
        problem: {
          title: fallback?.problem.title || "Overview",
          description: item.summary,
        },
        solution: {
          title: "Key Deliverables",
          description:
            item.metrics.length > 0
              ? item.metrics.join(" • ")
              : fallback?.solution.description || item.summary,
        },
        result: {
          title: "Impact",
          description:
            item.metrics.length > 0
              ? item.metrics.join(" · ")
              : fallback?.result.description || item.summary,
        },
        image:
          item.image?.src ||
          fallback?.image ||
          "/seed-assets/services/web-design/case-study/case_study_photo_0.jpg",
        imageAlt: item.image?.alt || item.title,
      };
    }
  );

  const mappedTestimonials: WebDesignTestimonialItem[] =
    cms.testimonials.items.map((item, idx) => {
      const fallback =
        WEB_DESIGN_DEFAULT_TESTIMONIALS[
          idx % WEB_DESIGN_DEFAULT_TESTIMONIALS.length
        ];
      return {
        id: `testimonial-${idx + 1}`,
        rating: item.rating ?? 5,
        maxRating: 5,
        quote: item.quote,
        author: item.authorName,
        role: [item.authorRole, item.companyName].filter(Boolean).join(", "),
        avatar: item.avatar || fallback?.avatar || "/seed-assets/services/web-design/testimonials/client_giana.png",
      };
    });

  const mappedBlogs: WebDesignBlogItem[] =
    cms.blogs.items.length > 0
      ? cms.blogs.items.map((b, idx) => {
          const fallback =
            WEB_DESIGN_DEFAULT_BLOGS[idx % WEB_DESIGN_DEFAULT_BLOGS.length];
          const safeSlug = sanitizeBlogSlug(b.slug);
          return {
            id: `blog-${idx + 1}`,
            slug: safeSlug || fallback?.slug || "blogs",
            title: b.title,
            date: fallback?.date || "Jul 27 2025",
            commentsCount: fallback?.commentsCount ?? 3,
            image: b.image.src,
            isHighlighted: idx === 0,
          };
        })
      : WEB_DESIGN_DEFAULT_BLOGS;

  return {
    hero: {
      badge: cms.hero.badge,
      title: cms.hero.title,
      highlightedTitle: cms.hero.highlightedTitle,
      subtitle: cms.hero.subtitle,
      cta: cms.hero.cta,
      heroImage: resolvedHeroImage,
      heroImageAlt: cms.hero.heroImage?.alt || cms.hero.title,
      secondaryImage: cms.hero.secondaryImage?.src,
      secondaryImageAlt: cms.hero.secondaryImage?.alt,
      arcImage: cms.hero.arcImage?.src,
      floatingPills:
        cms.hero.floatingPills && cms.hero.floatingPills.length > 0
          ? cms.hero.floatingPills
          : undefined,
      badges:
        cms.hero.badges.length > 0
          ? cms.hero.badges.map((b) => ({ src: b.src, alt: b.alt }))
          : undefined,
    },
    whyChooseUs: {
      title: cms.whyChooseUs.title,
      description: cms.whyChooseUs.description,
      cta: cms.whyChooseUs.cta,
      bannerImage: cms.whyChooseUs.bannerImage?.src,
      items: cms.whyChooseUs.items.map((i) => ({
        title: i.title,
        description: i.description,
        icon: i.icon,
      })),
    },
    stepProcess: {
      title: cms.stepProcess.title,
      description: cms.stepProcess.description,
      cta: cms.stepProcess.cta,
      hoverBg: cms.stepProcess.hoverBg,
      steps: stepProcessSteps,
    },
    recentProjects: {
      title: cms.recentProjects.title,
      description: cms.recentProjects.description,
      projects: cms.recentProjects.projects.map((p, idx) => ({
        id: `project-${idx + 1}`,
        title: p.title,
        category: p.category,
        image: p.image.src,
        alt: p.image.alt || p.title,
        href: p.href,
      })),
    },
    packageBreakdown: {
      badge: cms.packageBreakdown.badge,
      title: cms.packageBreakdown.title,
      description: cms.packageBreakdown.description,
      cta: cms.packageBreakdown.cta,
      items: cms.packageBreakdown.items.map((item) => ({
        title: item.title,
        desc: item.description,
      })),
    },
    pricing: adaptPricingTiers(cms.pricing.tiers, defaultPricing, {
      caption: defaultPricing.header?.caption,
      title: cms.pricing.title,
      content: cms.pricing.subtitle ?? defaultPricing.header?.content,
    }),
    comparisonTable: {
      header: {
        title: cms.comparisonTable.title,
        subtitle: cms.comparisonTable.subtitle,
      },
      logo: cms.comparisonTable.logo,
      rows: adaptComparisonRows(
        cms.comparisonTable.rows,
        WEB_DESIGN_DEFAULT_COMPARISON_ROWS
      ),
    },
    caseStudy: {
      title: cms.caseStudy.title,
      subtitle: cms.caseStudy.subtitle,
      cta: cms.caseStudy.cta,
      items: mappedCaseStudies,
    },
    testimonials: {
      title: cms.testimonials.title,
      cta: cms.testimonials.cta,
      ratingImage: cms.testimonials.ratingImage,
      items: mappedTestimonials,
    },
    blogs: {
      title: cms.blogs.title,
      description: cms.blogs.description,
      items: mappedBlogs,
    },
    ctaForm: {
      title: cms.ctaForm.title,
      subtitle: cms.ctaForm.subtitle,
      cta: cms.ctaForm.cta,
      image: cms.ctaForm.image?.src,
      imageAlt: cms.ctaForm.image?.alt || cms.ctaForm.title,
    },
    faqs: adaptFaqData(cms.faqs, defaultFaqs),
    conclusion: {
      title: cms.conclusion.title,
      description: cms.conclusion.description,
      cta: cms.conclusion.cta,
    },
  };
}

// ============================================================================
// 2. Web Development Template Adapter
// ============================================================================

export interface AdaptedWebDevelopmentData {
  hero: {
    rating: { score: string; text: string; stars: number };
    title: { primary: string; accent: string; highlight: string };
    description: string;
    cta: { label: string; href: string };
    centerImage?: StaticImageData | string;
    leftImage?: StaticImageData | string;
    rightImage?: StaticImageData | string;
  };
  features: {
    header: { title: string; subtitle: string };
    items: Array<{
      id: string;
      title: string;
      description: string;
      icon: StaticImageData | string;
      isHovered?: boolean;
    }>;
  };
  process: {
    header: { title: string; subtitle?: string };
    steps: Array<{
      stepNumber: string;
      title: string;
      description: string;
    }>;
    cta?: { label: string; href: string };
  };
  pricing: PricingSectionDataProps;
  caseStudies: {
    header: {
      title: string;
      subtitle: string;
      cta?: { label: string; href: string };
    };
    items: Array<{
      id: string;
      label: string;
      title: string;
      image: StaticImageData | string;
      borderColor: string;
      gradientBg: string;
    }>;
  };
  testimonials: {
    header: {
      title: string;
      subtitle: string;
      cta?: { label: string; href: string };
    };
    items: Array<{
      id: string;
      clientName: string;
      clientRole: string;
      quote: string;
      rating: number;
      image: StaticImageData | string;
    }>;
  };
  ctaBanner: {
    title: string;
    subtitle: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
  };
  faq: {
    header: { title: string; subtitle?: string };
    items: Array<{
      id: string;
      question: string;
      answer: string;
      isOpenDefault?: boolean;
    }>;
    conclusion?: {
      title?: string;
      text: string;
      cta?: { label: string; href: string };
    };
  };
}

function splitThreePartTitle(
  rawTitle: string,
  fallback: { primary: string; accent: string; highlight: string }
): { primary: string; accent: string; highlight: string } {
  const words = rawTitle.trim().split(/\s+/).filter(Boolean);
  if (words.length < 3) {
    return {
      primary: rawTitle.trim() || fallback.primary,
      accent: "",
      highlight: "",
    };
  }
  const highlight = words[words.length - 1];
  const accent = words[words.length - 2];
  const primary = words.slice(0, -2).join(" ");
  return { primary, accent, highlight };
}

function parseRatingFromBadge(
  badge: string | undefined,
  fallback: { score: string; text: string; stars: number }
): { score: string; text: string; stars: number } {
  if (!badge || !badge.trim()) return fallback;
  const trimmed = badge.trim();
  const match = trimmed.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (match) {
    return {
      score: match[2].trim(),
      text: match[1].trim() || fallback.text,
      stars: fallback.stars,
    };
  }
  return {
    score: fallback.score,
    text: trimmed,
    stars: fallback.stars,
  };
}

const CASE_STUDY_CARD_STYLES: Record<
  string,
  { borderColor: string; gradientBg: string }
> = {
  problem: {
    borderColor: "#E33545",
    gradientBg:
      "linear-gradient(103.39deg, rgba(227, 53, 69, 0) 46.31%, #E33545 189.63%), #FFFFFF",
  },
  solution: {
    borderColor: "#17B239",
    gradientBg:
      "linear-gradient(103.39deg, rgba(23, 178, 57, 0) 46.31%, #17B239 189.63%), #FFFFFF",
  },
  result: {
    borderColor: "#305CD8",
    gradientBg:
      "linear-gradient(103.39deg, rgba(48, 92, 216, 0) 46.31%, #305CD8 189.63%), #FFFFFF",
  },
};

export function adaptWebDevelopmentSections(
  sections: Record<string, unknown> | undefined,
  heroImageUrl: string | null | undefined
): AdaptedWebDevelopmentData | null {
  const cms = parseServiceSections(webDevelopmentSectionsSchema, sections);
  if (!cms) return null;

  const defaults = webDevelopmentData;
  const resolvedCenterImage = resolveHeroImageUrl(
    heroImageUrl,
    cms.hero.images[0]?.src
  );

  const defaultPromo = adaptPromoBanner(cms.ctaBanner, {
    title: defaults.ctaBanner.title,
    description: defaults.ctaBanner.subtitle,
    primaryButton: defaults.ctaBanner.primaryCta,
    secondaryButton: defaults.ctaBanner.secondaryCta,
  });

  const mappedPricing = adaptPricingTiers(
    cms.pricing.tiers,
    defaults.pricing as PricingSectionDataProps,
    {
      caption: cms.pricing.hideBadge
        ? ""
        : cms.pricing.badge || defaults.pricing.header.caption,
      title: cms.pricing.title,
      content: cms.pricing.subtitle ?? defaults.pricing.header.content,
    }
  );

  return {
    hero: {
      rating: parseRatingFromBadge(cms.hero.badge, defaults.hero.rating),
      title: splitThreePartTitle(cms.hero.title, defaults.hero.title),
      description: cms.hero.subtitle,
      cta: cms.hero.cta,
      centerImage: resolvedCenterImage,
      leftImage: cms.hero.images[1]?.src,
      rightImage: cms.hero.images[2]?.src,
    },
    features: {
      header: {
        title: cms.features.title,
        subtitle: cms.features.subtitle || defaults.features.header.subtitle,
      },
      items: cms.features.items.map((item, idx) => {
        const fallbackItem =
          defaults.features.items[idx % defaults.features.items.length];
        return {
          id: `feature-${idx + 1}`,
          title: item.title,
          description: item.description,
          icon:
            item.image ||
            item.icon ||
            fallbackItem?.icon ||
            "/seed-assets/services/web-development/features/icon-custom-code.webp",
          isHovered: idx === 0,
        };
      }),
    },
    process: {
      header: {
        title: cms.stepProcess.title,
        subtitle: defaults.process.header.subtitle,
      },
      steps: cms.stepProcess.steps.map((s, idx) => ({
        stepNumber: s.step ? `STEP ${s.step}`.replace(/^STEP\s+STEP\s+/i, "STEP ") : `STEP ${idx + 1}`,
        title: s.title,
        description: s.description,
      })),
      cta: cms.stepProcess.cta ?? cms.conclusion.cta ?? defaults.process.cta,
    },
    pricing: mappedPricing,
    caseStudies: {
      header: {
        title: cms.caseStudies.title,
        subtitle: defaults.caseStudies.header.subtitle,
        cta: defaults.caseStudies.header.cta,
      },
      items: cms.caseStudies.items.map((item, idx) => {
        const fallback =
          defaults.caseStudies.items[idx % defaults.caseStudies.items.length];
        const categoryKey = (item.category || fallback?.label || "Result")
          .trim()
          .toLowerCase();
        const style =
          CASE_STUDY_CARD_STYLES[categoryKey] ??
          CASE_STUDY_CARD_STYLES[
            ["problem", "solution", "result"][idx % 3]
          ];
        return {
          id: item.slug || fallback?.id || `cs-${idx + 1}`,
          label: item.category || fallback?.label || "Case Study",
          title: item.title,
          image:
            item.image?.src ||
            fallback?.image ||
            "/seed-assets/services/web-development/projects/project-1-ecommerce.jpg",
          borderColor: style.borderColor,
          gradientBg: style.gradientBg,
        };
      }),
    },
    testimonials: {
      header: defaults.testimonials.header,
      items: cms.testimonials.items.map((item, idx) => {
        const fallback =
          defaults.testimonials.items[idx % defaults.testimonials.items.length];
        return {
          id: `review-${idx + 1}`,
          clientName: item.authorName,
          clientRole:
            [item.authorRole, item.companyName].filter(Boolean).join(", ") ||
            fallback?.clientRole ||
            "",
          quote: item.quote,
          rating: item.rating ?? 5,
          image:
            item.avatar ||
            fallback?.image ||
            "/seed-assets/services/web-development/testimonials/testimonial-photo.jpg",
        };
      }),
    },
    ctaBanner: {
      title: defaultPromo.title || defaults.ctaBanner.title,
      subtitle: defaultPromo.description || defaults.ctaBanner.subtitle,
      primaryCta: {
        label:
          defaultPromo.primaryButton?.label || defaults.ctaBanner.primaryCta.label,
        href:
          defaultPromo.primaryButton?.href || defaults.ctaBanner.primaryCta.href,
      },
      secondaryCta: {
        label:
          defaultPromo.secondaryButton?.label ||
          defaults.ctaBanner.secondaryCta.label,
        href:
          defaultPromo.secondaryButton?.href ||
          defaults.ctaBanner.secondaryCta.href,
      },
    },
    faq: {
      header: {
        title: cms.faqs.title,
        subtitle: defaults.faq.header.subtitle,
      },
      items: cms.faqs.items.map((item, idx) => ({
        id: item.id || `faq-${idx + 1}`,
        question: item.question,
        answer: item.answer,
        isOpenDefault: idx === 0,
      })),
      conclusion: {
        title: cms.conclusion.title,
        text: cms.conclusion.description,
        cta: cms.conclusion.cta,
      },
    },
  };
}

// ============================================================================
// 3. Digital Marketing Template Adapter
// ============================================================================

export interface AdaptedDigitalMarketingData {
  hero: {
    badge?: string;
    title: { prefix: string; accent: string; suffix: string };
    description: string;
    cta: { label: string; href: string };
    heroImage?: { src: string; alt: string };
  };
  features: {
    header: {
      title: string;
      subtitle: string;
      cta?: { label: string; href: string };
    };
    items: Array<{
      id: string;
      title: string;
      highlightText?: string;
      description: string;
      variant?: "white" | "featured";
      iconPath?: string;
    }>;
    banner?: { src: string; alt: string };
  };
  process: {
    header: {
      title: string;
      subtitle: string;
      cta?: { label: string; href: string };
    };
    steps: DigitalMarketingProcessItem[];
  };
  strategy: DigitalMarketingStrategyData;
  pricing: PricingSectionDataProps;
  comparisonTable: {
    header: { title: string; subtitle: string };
    rows: ComparisonRowData[];
  };
  caseStudies: DigitalMarketingCaseStudiesData;
  testimonials: TestimonialsAdaptedData;
  blogs: {
    badge?: string;
    title: string;
    subtitle: string;
    items: DigitalMarketingBlogItem[];
  };
  ctaBanner: {
    title: string;
    description: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
  };
  ctaForm: {
    badge?: string;
    title: string;
    subtitle: string;
    ctaLabel?: string;
  };
  faq: FaqDataProps;
  conclusion: {
    title?: string;
    text: string;
    cta?: { label: string; href: string };
  };
}

type TestimonialsAdaptedData = DigitalMarketingTestimonialsData;

const DM_PROCESS_ICONS: DigitalMarketingProcessIconType[] = [
  "find",
  "blog",
  "ads",
  "email",
  "ad",
  "chart",
  "funnel",
  "shield",
  "network",
  "automation",
];

const DM_STRATEGY_COLORS = [
  { bgColor: "#F6EBFE", waveColor: "#C7B0FE" },
  { bgColor: "#ECEDF9", waveColor: "#B5B8E8" },
  { bgColor: "#F3F0D7", waveColor: "#DED69C" },
  { bgColor: "#F6EBFE", waveColor: "#C7B0FE" },
  { bgColor: "#D7ECFE", waveColor: "#A9D5FD" },
];

const DM_TAB_COLORS = [
  { bgColor: "#EE3838", borderColor: "#EE3838" },
  { bgColor: "#305CD8", borderColor: "#305CD8" },
  { bgColor: "#903DD1", borderColor: "#903DD1" },
];

const DM_BLOG_ACCENTS = ["#305CD8", "#903DD1", "#1AADFE"];

function splitMarketingHeroTitle(
  rawTitle: string,
  fallback: { prefix: string; accent: string; suffix: string }
): { prefix: string; accent: string; suffix: string } {
  const trimmed = rawTitle.trim();
  if (!trimmed) return fallback;
  if (trimmed === `${fallback.prefix} ${fallback.accent} ${fallback.suffix}`) {
    return fallback;
  }
  const words = trimmed.split(/\s+/);
  if (words.length < 3) {
    return { prefix: trimmed, accent: "", suffix: "" };
  }
  const splitStart = Math.max(1, Math.floor(words.length / 3));
  const splitEnd = Math.max(splitStart + 1, Math.ceil((words.length * 2) / 3));
  return {
    prefix: words.slice(0, splitStart).join(" "),
    accent: words.slice(splitStart, splitEnd).join(" "),
    suffix: words.slice(splitEnd).join(" "),
  };
}

export function adaptDigitalMarketingSections(
  sections: Record<string, unknown> | undefined,
  heroImageUrl: string | null | undefined
): AdaptedDigitalMarketingData | null {
  const cms = parseServiceSections(digitalMarketingSectionsSchema, sections);
  if (!cms) return null;

  const defaults = digitalMarketingData;
  const resolvedHeroSrc = resolveHeroImageUrl(
    heroImageUrl,
    cms.hero.images[0]?.src
  );

  const bannerRef = cms.hero.images[1] ?? defaults.features.banner;

  const mappedPricing = adaptPricingTiers(
    cms.pricing.tiers,
    defaults.pricing as PricingSectionDataProps,
    {
      caption: cms.pricing.badge || defaults.pricing.header.caption,
      title: cms.pricing.title,
      content: cms.pricing.subtitle ?? defaults.pricing.header.content,
    }
  );

  const promoAdapted: PromoBannerAdaptedProps = adaptPromoBanner(cms.ctaBanner, {
    title: defaults.ctaBanner.title,
    description: defaults.ctaBanner.description,
    primaryButton: defaults.ctaBanner.primaryCta,
    secondaryButton: defaults.ctaBanner.secondaryCta,
  });

  const mappedTabs = cms.caseStudies.tabs.map((t, idx) => {
    const color = DM_TAB_COLORS[idx % DM_TAB_COLORS.length];
    return {
      id:
        t.tab
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-") || `tab-${idx + 1}`,
      label: t.tab,
      bgColor: color.bgColor,
      borderColor: color.borderColor,
      title: t.items[0]?.title,
      summary: t.items[0]?.summary,
      metrics: t.items[0]?.metrics,
      image: t.items[0]?.image?.src,
    };
  });

  const firstTabImage =
    cms.caseStudies.tabs[0]?.items[0]?.image?.src ||
    defaults.caseStudies.image;

  const mappedBlogs: DigitalMarketingBlogItem[] =
    cms.blogs.items.length > 0
      ? cms.blogs.items.map((item, idx) => {
          const fallback =
            defaults.blogs.items[idx % defaults.blogs.items.length];
          const safeSlug = sanitizeBlogSlug(item.slug);
          return {
            id: `blog-${idx + 1}`,
            category: fallback?.category || "Growth Guide",
            readTime: fallback?.readTime || "5 min read",
            date: fallback?.date || "Latest",
            title: item.title,
            excerpt: item.excerpt || fallback?.excerpt || "",
            href: safeSlug ? `/blog/${safeSlug}` : "/blogs",
            accentColor: DM_BLOG_ACCENTS[idx % DM_BLOG_ACCENTS.length],
            image: item.image,
          };
        })
      : defaults.blogs.items;

  return {
    hero: {
      badge: cms.hero.badge,
      title: splitMarketingHeroTitle(cms.hero.title, defaults.hero.title),
      description: cms.hero.subtitle,
      cta: cms.hero.cta,
      heroImage: resolvedHeroSrc
        ? {
            src: resolvedHeroSrc,
            alt: cms.hero.images[0]?.alt || cms.hero.title,
          }
        : undefined,
    },
    features: {
      header: {
        title: cms.features.title,
        subtitle: cms.features.subtitle || defaults.features.header.subtitle,
        cta: cms.features.cta ?? defaults.features.header.cta,
      },
      items: cms.features.items.map((item, idx) => {
        const fallback =
          defaults.features.items[idx % defaults.features.items.length];
        const percentMatch = item.description.match(/^(\d+%)\s+(.*)$/);
        return {
          id: `dm-feature-${idx + 1}`,
          title: item.title,
          highlightText: percentMatch ? percentMatch[1] : undefined,
          description: percentMatch ? percentMatch[2] : item.description,
          variant: idx === 1 ? ("featured" as const) : ("white" as const),
          iconPath:
            item.image ||
            item.icon ||
            fallback?.iconPath ||
            "/seed-assets/services/digital-marketing/why-choose-us/icon_3d.png",
        };
      }),
      banner: bannerRef
        ? { src: bannerRef.src, alt: bannerRef.alt || cms.features.title }
        : undefined,
    },
    process: {
      header: {
        title: cms.stepProcess.title,
        subtitle: cms.stepProcess.subtitle || defaults.process.header.subtitle,
        cta: cms.stepProcess.cta ?? defaults.process.header.cta,
      },
      steps: cms.stepProcess.steps.map((s, idx) => {
        const fallback = defaults.process.steps[idx];
        return {
          id: fallback?.id || `dm-step-${idx + 1}`,
          title: s.title,
          subtitle: s.description,
          ctaText: fallback?.ctaText || "Learn More",
          href: fallback?.href || "/contact-us",
          iconType:
            fallback?.iconType ??
            DM_PROCESS_ICONS[idx % DM_PROCESS_ICONS.length],
        };
      }),
    },
    strategy: {
      header: {
        title: cms.strategySteps.title,
        subtitle: cms.strategySteps.subtitle || defaults.strategy.header.subtitle,
        cta: cms.strategySteps.cta ?? defaults.strategy.header.cta,
      },
      steps: cms.strategySteps.steps.map((s, idx) => {
        const color = DM_STRATEGY_COLORS[idx % DM_STRATEGY_COLORS.length];
        const stepNum =
          typeof s.step === "number"
            ? s.step
            : Number.parseInt(String(s.step ?? idx + 1), 10) || idx + 1;
        return {
          id: `strategy-step-${idx + 1}`,
          stepNumber: stepNum,
          stepLabel: s.description || `STEP ${stepNum}`,
          title: s.title,
          position: idx % 2 === 0 ? ("bottom" as const) : ("top" as const),
          bgColor: color.bgColor,
          waveColor: color.waveColor,
        };
      }),
    },
    pricing: mappedPricing,
    comparisonTable: {
      header: {
        title: cms.comparisonTable.title,
        subtitle: defaults.comparisonTable.header.subtitle,
      },
      rows: adaptComparisonRows(
        cms.comparisonTable.rows,
        defaults.comparisonTable.rows
      ),
    },
    caseStudies: {
      header: {
        title: cms.caseStudies.title,
        subtitle: cms.caseStudies.subtitle || defaults.caseStudies.header.subtitle,
        cta: cms.caseStudies.cta ?? defaults.caseStudies.header.cta,
      },
      tabs: mappedTabs,
      image: firstTabImage,
    },
    testimonials: {
      header: {
        title: cms.testimonials.title,
        subtitle: cms.testimonials.subtitle || defaults.testimonials.header.subtitle,
      },
      items: cms.testimonials.items.map((item, idx) => ({
        id: `testimonial-${idx + 1}`,
        rating: item.rating ?? 5,
        content: item.quote,
        isFeatured: idx % 6 === 2,
        author: {
          name: item.authorName,
          role: [item.authorRole, item.companyName].filter(Boolean).join(", "),
          avatar:
            item.avatar ||
            `/seed-assets/services/digital-marketing/testimonials/avatar-${(idx % 6) + 1}.png`,
        },
      })),
    },
    blogs: {
      badge: defaults.blogs.badge,
      title: cms.blogs.title,
      subtitle: defaults.blogs.subtitle,
      items: mappedBlogs,
    },
    ctaBanner: {
      title: promoAdapted.title || defaults.ctaBanner.title,
      description: promoAdapted.description || defaults.ctaBanner.description,
      primaryCta: {
        label:
          promoAdapted.primaryButton?.label ||
          defaults.ctaBanner.primaryCta.label,
        href:
          promoAdapted.primaryButton?.href ||
          defaults.ctaBanner.primaryCta.href,
      },
      secondaryCta: {
        label:
          promoAdapted.secondaryButton?.label ||
          defaults.ctaBanner.secondaryCta.label,
        href:
          promoAdapted.secondaryButton?.href ||
          defaults.ctaBanner.secondaryCta.href,
      },
    },
    ctaForm: {
      badge: defaults.ctaForm.badge,
      title: cms.ctaForm.title,
      subtitle: cms.ctaForm.subtitle ?? defaults.ctaForm.subtitle,
      ctaLabel: defaults.ctaForm.ctaLabel,
    },
    faq: adaptFaqData(cms.faqs, defaults.faq as FaqDataProps),
    conclusion: {
      title: cms.conclusion.title,
      text: cms.conclusion.description,
      cta: cms.conclusion.cta,
    },
  };
}
