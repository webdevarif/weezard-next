/**
 * Web Development Services Page Content
 * 
 * Modular composition assembling the Web Development service journey.
 * Each section is isolated in its own dedicated sub-folder under ./sections/.
 * All section data is sourced dynamically from content.ts (single source of truth).
 */

"use client";

import React from "react";
import WebDevelopmentHero from "./sections/hero";
import FeaturesSection from "./sections/features";
import StepProcessSection from "./sections/step-process";
import Pricing from "@/app/[locale]/components/sections/Pricing";
import CaseStudiesSection from "./sections/case-studies";
import TestimonialsSection from "./sections/testimonials";
import CtaBannerSection from "./sections/cta-banner";
import WebDevFaqSection from "./sections/faq";
import { webDevelopmentData } from "./content";
import { adaptWebDevelopmentSections } from "@/lib/cms/service-adapters";
import { isSectionHidden } from "@/lib/validation/templates";

export interface WebDevelopmentPageContentProps {
  sections?: Record<string, unknown>;
  heroImageUrl?: string | null;
}

export function PageContent({
  sections,
  heroImageUrl,
}: WebDevelopmentPageContentProps = {}) {
  // Use validated CMS sections when provided, falling back to static content.ts
  const data =
    adaptWebDevelopmentSections(sections, heroImageUrl) ?? webDevelopmentData;

  return (
    <main className="w-full min-h-screen bg-white">
      {/* 1. Hero Section with dynamic data from content.ts and multi-layer animations */}
      {!isSectionHidden(sections, "hero") && (
        <WebDevelopmentHero data={data.hero} />
      )}

      {/* 2. Features / Why Choose Us Section (6 Horizontal Cards with 3D Icons) */}
      {!isSectionHidden(sections, "features") && (
        <FeaturesSection data={data.features} />
      )}

      {/* 3. Our Step-by-Step Development Process (5-Step Staggered Timeline) */}
      {!isSectionHidden(sections, "stepProcess") && (
        <StepProcessSection data={data.process} />
      )}

      {/* 4. Web Development Transparent Pricing (Starter, Growth [Featured], Scale + Custom Quote Banner) */}
      {!isSectionHidden(sections, "pricing") && (
        <Pricing data={data.pricing} />
      )}

      {/* 5. Case Studies & Impact Section (Problem, Solution, Result 3-Card Grid) */}
      {!isSectionHidden(sections, "caseStudies") && (
        <CaseStudiesSection data={data.caseStudies} />
      )}

      {/* 6. Client Feedback & Testimonials Carousel */}
      {!isSectionHidden(sections, "testimonials") && (
        <TestimonialsSection data={data.testimonials} />
      )}

      {/* 7. Mid-Page High-Impact CTA Banner */}
      {!isSectionHidden(sections, "ctaBanner") && (
        <CtaBannerSection data={data.ctaBanner} />
      )}

      {/* 8. Frequently Asked Questions & Conclusion Summary Box */}
      {!isSectionHidden(sections, "faqs") && (
        <WebDevFaqSection data={data.faq} />
      )}
    </main>
  );
}

export default PageContent;
