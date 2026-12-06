"use client";

/**
 * Portfolio Single (Case Study) Page Content
 *
 * Composes modular sections matching Figma frame 68297:36319:
 * 1. Hero banner with frosted-glass metadata strip
 * 2. Project overview (key insight + narrative + metadata table)
 * 3. Shared CaseVideoSection (interactive video lightbox)
 * 4. Features showcase (heading + comparison matrix banner)
 * 5. Opportunity narrative + stacked showcase gallery
 * 6. Shared Faq section
 */

import CaseVideoSection from "@/app/[locale]/components/sections/case-video";
import Faq from "@/app/[locale]/components/sections/Faq";
import { CASE_STUDY_DATA } from "./content";
import PortfolioSingleHeroSection from "./sections/hero";
import ProjectOverviewSection from "./sections/project-overview";
import FeaturesShowcaseSection from "./sections/features-showcase";
import OpportunitySection from "./sections/opportunity";

export function PageContent() {
  return (
    <>
      <PortfolioSingleHeroSection data={CASE_STUDY_DATA.hero} />
      <ProjectOverviewSection data={CASE_STUDY_DATA.overview} />
      <CaseVideoSection />
      <FeaturesShowcaseSection data={CASE_STUDY_DATA.features} />
      <OpportunitySection data={CASE_STUDY_DATA.opportunity} />
      <Faq data={CASE_STUDY_DATA.faqs} className="!pb-0 lg:!pb-[100px]" />
    </>
  );
}
