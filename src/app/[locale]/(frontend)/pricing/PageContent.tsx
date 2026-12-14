"use client";

/**
 * Pricing Page Content
 *
 * Orchestrates all 10 sections of the Weezard Pricing page matching
 * Figma frame `65122:6172`:
 * 1. Hero
 * 2. Every Package
 * 3. Pricing Tiers (reusing shared Pricing section)
 * 4. Side-by-Side Comparison Table
 * 5. Consultation CTA (reusing shared PromoBanner)
 * 6. Why Choose Weezard Over Others
 * 7. Services Highlight
 * 8. Solutions ("Built to Grow With You")
 * 9. Custom Plan Banner
 * 10. FAQ & Conclusion (reusing shared Faq section)
 */

import React from "react";
import Pricing from "@/app/[locale]/components/sections/Pricing";
import PromoBanner from "@/app/[locale]/components/cards/promo-banner";
import Faq from "@/app/[locale]/components/sections/Faq";
import {
  CTA_BANNER_DATA,
  PRICING_FAQ_DATA,
  PRICING_TIERS_DATA,
} from "./data/pricingData";
import { PricingHeroSection } from "./sections/hero";
import { EveryPackageSection } from "./sections/every-package";
import { ComparisonTableSection } from "./sections/comparison-table";
import { WhyChooseSection } from "./sections/why-choose";
import { ServicesHighlightSection } from "./sections/services-highlight";
import { SolutionsSection } from "./sections/solutions";
import { CustomPlanSection } from "./sections/custom-plan";
import { ReadyToBuildSection } from "./sections/ready-to-build";
import { LimitedOfferSection } from "./sections/limited-offer";
import {
  adaptFaqData,
  adaptPricingPlans,
  adaptPricingSections,
  adaptPromoBanner,
} from "@/lib/cms/page-adapters";
import { isSectionHidden } from "@/lib/validation/templates";
import type { SeedPricingPlan } from "@/lib/seed-data";

export interface PricingPageContentProps {
  sections?: Record<string, unknown>;
  pricingPlans?: SeedPricingPlan[];
}

export function PageContent({ sections, pricingPlans }: PricingPageContentProps) {
  const cms = adaptPricingSections(sections);
  const tiersData = adaptPricingPlans(
    pricingPlans,
    PRICING_TIERS_DATA,
    cms?.tiers
      ? {
          title: cms.tiers.title,
          content: cms.tiers.subtitle ?? PRICING_TIERS_DATA.header?.content,
        }
      : undefined,
    cms?.tiers.list
  );
  const adaptedRows = cms?.comparisonTable.rows.map((row) => ({
    feature: row.feature,
    starter: row.others ?? row.freelancer ?? false,
    growth: row.agency ?? row.weezard,
    growthPlus: row.weezard,
  }));
  const ctaBannerProps = adaptPromoBanner(cms?.ctaBanner, {
    variant: "center",
    showBorder: false,
    glowVariant: "yellow",
    showIcon: false,
    title: CTA_BANNER_DATA.title,
    description: CTA_BANNER_DATA.description,
    primaryButton: CTA_BANNER_DATA.primaryButton,
    secondaryButton: CTA_BANNER_DATA.secondaryButton,
  });
  const faqData = adaptFaqData(cms?.faqs, PRICING_FAQ_DATA);

  return (
    <main className="overflow-x-hidden">
      {/* 1. Hero Section */}
      {!isSectionHidden(sections, "hero") && (
        <PricingHeroSection
          badge={cms?.hero.badge}
          title={cms?.hero.title}
          subtitle={cms?.hero.subtitle}
          accentImage={cms?.hero.accentImage}
          floatingImages={cms?.hero.floatingImages}
        />
      )}

      {/* 2. Every Plan Comes Fully Loaded */}
      {!isSectionHidden(sections, "everyPackage") && (
        <EveryPackageSection
          title={cms?.everyPackage.title}
          description={cms?.everyPackage.description}
          photo={cms?.everyPackage.photo}
          priceTag={cms?.everyPackage.priceTag}
          items={cms?.everyPackage.items}
        />
      )}

      {/* 3. Pricing Plans (Starter, Growth, Scale) */}
      {!isSectionHidden(sections, "tiers") && (
        <div id="pricing-plans" className="scroll-mt-20">
          <Pricing data={tiersData} />
        </div>
      )}

      {/* 4. Side-by-Side Comparison Table */}
      {!isSectionHidden(sections, "comparisonTable") && (
        <ComparisonTableSection
          title={cms?.comparisonTable.title}
          subtitle={cms?.comparisonTable.subtitle}
          rows={adaptedRows}
        />
      )}

      {/* 5. Consultation CTA Banner */}
      {!isSectionHidden(sections, "ctaBanner") && (
        <section className="pb-[60px] sm:pb-[80px] lg:pb-[120px] bg-white">
          <div className="container">
            <PromoBanner {...ctaBannerProps} />
          </div>
        </section>
      )}

      {/* 6. Why Choose Weezard Over Others */}
      {!isSectionHidden(sections, "whyChoose") && (
        <WhyChooseSection
          title={cms?.whyChoose.title}
          items={cms?.whyChoose.items}
        />
      )}

      {/* 7. Beyond Websites: Services Highlight */}
      {!isSectionHidden(sections, "servicesHighlight") && (
        <ServicesHighlightSection
          title={cms?.servicesHighlight.title}
          visual={cms?.servicesHighlight.visual}
          items={cms?.servicesHighlight.items}
        />
      )}

      {/* 8. Solutions: Built to Grow With You */}
      {!isSectionHidden(sections, "solutions") && (
        <SolutionsSection
          title={cms?.solutions.title}
          subtitle={cms?.solutions.subtitle}
          items={cms?.solutions.items}
        />
      )}

      {/* 9. Want a Custom Plan? Banner */}
      {!isSectionHidden(sections, "customPlan") && (
        <CustomPlanSection
          title={cms?.customPlan.title}
          description={cms?.customPlan.description}
          cta={cms?.customPlan.cta}
        />
      )}

      {/* 10-12. Ready to Build, Limited Offer & FAQ with Figma 65237:7064 Ambient Gradient Orbs */}
      <div className="relative overflow-hidden bg-white">
        {/* 65237:7068 — Sky Cyan Glow at bottom-right of ReadyToBuild / top-right of LimitedOffer (y=38589 => top-[688px], x=331 => -right-[17vw]) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none hidden lg:block absolute inset-0 z-0"
        >
          <span className="absolute top-[688px] -right-[17vw] w-[702px] h-[702px] rounded-full bg-[#86DDF1] opacity-55 blur-[300px]" />
        </div>

        <div className="relative z-10">
          {/* 10. Ready to Build Showcase */}
          {!isSectionHidden(sections, "readyToBuild") && (
            <ReadyToBuildSection
              title={cms?.readyToBuild.title}
              description={cms?.readyToBuild.description}
              cta={cms?.readyToBuild.cta}
              bannerImage={cms?.readyToBuild.bannerImage}
            />
          )}

          {/* 11. 50% Off Growth Plan Limited Offer */}
          {!isSectionHidden(sections, "limitedOffer") && (
            <LimitedOfferSection
              badge={cms?.limitedOffer.badge}
              title={cms?.limitedOffer.title}
              description={cms?.limitedOffer.description}
              cta={cms?.limitedOffer.cta}
              priceTagImage={cms?.limitedOffer.priceTagImage}
            />
          )}

          {/* 12. FAQ & Conclusion with 65237:7067 (#903DD1) & 65237:7066 (#EAD53F) anchored directly to FAQ */}
          {!isSectionHidden(sections, "faqs") && (
            <Faq
              data={faqData}
              className="bg-transparent"
              shapes={
                <>
                  {/* 65237:7067 — Purple Glow at left edge of FAQ (454x454, #903DD1, x=-1225 => left-0) */}
                  <span className="hidden lg:inline-block bg-[#903DD1] w-[454px] h-[454px] rounded-full opacity-40 blur-[300px] absolute top-0 left-0 -z-[1]" />
                  {/* 65237:7066 — Yellow Glow at right edge of FAQ (506x506, #EAD53F, x=376 => -right-[10vw]) */}
                  <span className="hidden lg:inline-block bg-[#EAD53F] w-[506px] h-[506px] rounded-full opacity-50 blur-[250px] absolute top-[32px] -right-[10vw] -z-[1]" />
                  {/* Mobile purple glow */}
                  <span className="inline-block lg:hidden bg-purple h-[230px] w-[230px] rounded-[50%] blur-[160px] absolute bottom-[20%] start-0 -z-[1] opacity-20" />
                </>
              }
            />
          )}
        </div>
      </div>
    </main>
  );
}
