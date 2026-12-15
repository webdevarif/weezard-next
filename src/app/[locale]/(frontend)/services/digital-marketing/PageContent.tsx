"use client";

import React from "react";
import DigitalMarketingHero from "./sections/hero";
import DigitalMarketingFeatures from "./sections/features";
import DigitalMarketingProcess from "./sections/step-process";
import DigitalMarketingRecentProjects from "./sections/recent-projects";
import Pricing from "@/app/[locale]/components/sections/Pricing";
import DigitalMarketingComparisonTable from "./sections/comparison-table";
import DigitalMarketingCaseStudies from "./sections/case-studies";
import DigitalMarketingTestimonials from "./sections/testimonials";
import DigitalMarketingBlogs from "./sections/blogs";
import DigitalMarketingCtaBanner from "./sections/cta-banner";
import DigitalMarketingCtaForm from "./sections/cta-form";
import DigitalMarketingFaq from "./sections/faq";
import DigitalMarketingConclusion from "./sections/conclusion";
import { digitalMarketingData } from "./content";
import { adaptDigitalMarketingSections } from "@/lib/cms/service-adapters";
import { isSectionHidden } from "@/lib/validation/templates";
import type { FaqDataProps } from "@/app/[locale]/components/sections/Faq/types";
import type { PricingSectionDataProps } from "@/app/[locale]/components/sections/Pricing/types";

export interface DigitalMarketingPageContentProps {
  sections?: Record<string, unknown>;
  heroImageUrl?: string | null;
}

/**
 * Digital Marketing Services Page Content
 *
 * Complete 13-Section Modular Architecture aligned with Figma 64834:16059:
 * 1.  HeroSection: sections/hero/index.tsx
 * 2.  FeaturesSection (Why Digital Marketing): sections/features/index.tsx
 * 3.  ServicesSection (Dark #092856 What's Included, Figma 64923:5765): sections/step-process/index.tsx
 * 4.  StepProcessSection (How We Craft Your Marketing Strategy): sections/recent-projects/index.tsx
 * 5.  PricingSection: @/app/[locale]/components/sections/Pricing
 * 6.  ComparisonTableSection (Figma 65283:7483): sections/comparison-table/index.tsx
 * 7.  CaseStudiesSection: sections/case-studies/index.tsx
 * 8.  TestimonialsSection: sections/testimonials/index.tsx
 * 9.  BlogsSection (Resources & Insights): sections/blogs/index.tsx
 * 10. CtaBannerSection (High-Impact Growth CTA): sections/cta-banner/index.tsx
 * 11. CtaFormSection (Interactive Free Audit Form): sections/cta-form/index.tsx
 * 12. FaqSection (Figma 64939:5072): sections/faq/index.tsx
 * 13. ConclusionSection (Figma 64939:5143): sections/conclusion/index.tsx
 *
 * Single Source of Truth: content.ts
 */
export function PageContent({
  sections,
  heroImageUrl,
}: DigitalMarketingPageContentProps = {}) {
  const data =
    adaptDigitalMarketingSections(sections, heroImageUrl) ?? digitalMarketingData;

  return (
    <main className="w-full min-h-screen bg-white">
      {/* 1. Hero Section */}
      {!isSectionHidden(sections, "hero") && (
        <DigitalMarketingHero data={data.hero} />
      )}

      {/* 2. Why Digital Marketing / Features */}
      {!isSectionHidden(sections, "features") && (
        <DigitalMarketingFeatures data={data.features} />
      )}

      {/* 3. Dark #092856 Marketing Services Section (Figma 64923:5765) */}
      {!isSectionHidden(sections, "stepProcess") && (
        <DigitalMarketingProcess data={data.process} />
      )}

      {/* 4. How We Craft Your Marketing Strategy (5-Step Roadmap) */}
      {!isSectionHidden(sections, "strategySteps") && (
        <DigitalMarketingRecentProjects data={data.strategy} />
      )}

      {/* 5. Pricing (Starter Growth, Growth Acceleration, Scale Enterprise) */}
      {!isSectionHidden(sections, "pricing") && (
        <Pricing data={data.pricing as PricingSectionDataProps} />
      )}

      {/* 6. Dynamic Comparison Table (Figma 65283:7483) */}
      {!isSectionHidden(sections, "comparisonTable") && (
        <DigitalMarketingComparisonTable data={data.comparisonTable} />
      )}

      {/* 7. Real Case Studies & Impact */}
      {!isSectionHidden(sections, "caseStudies") && (
        <DigitalMarketingCaseStudies data={data.caseStudies} />
      )}

      {/* 8. Client Testimonials & Feedback */}
      {!isSectionHidden(sections, "testimonials") && (
        <DigitalMarketingTestimonials data={data.testimonials} />
      )}

      {/* 9. Resources & Marketing Insights (Blogs) */}
      {!isSectionHidden(sections, "blogs") && (
        <DigitalMarketingBlogs data={data.blogs} />
      )}

      {/* 10. High-Impact Growth CTA Banner */}
      {!isSectionHidden(sections, "ctaBanner") && (
        <DigitalMarketingCtaBanner data={data.ctaBanner} />
      )}

      {/* 11. Interactive Free Marketing Audit Form */}
      {!isSectionHidden(sections, "ctaForm") && (
        <DigitalMarketingCtaForm data={data.ctaForm} />
      )}

      {/* 12. FAQ Section with "Still have a questions?" Banner (Figma 64939:5072) */}
      {!isSectionHidden(sections, "faqs") && (
        <DigitalMarketingFaq data={data.faq as FaqDataProps} />
      )}

      {/* 13. Conclusion Summary Card with Gradient Accent Border (Figma 64939:5143) */}
      {!isSectionHidden(sections, "conclusion") && (
        <DigitalMarketingConclusion data={data.conclusion} />
      )}
    </main>
  );
}

export default PageContent;
