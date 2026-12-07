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

export function PageContent() {
  return (
    <main className="overflow-x-hidden">
      {/* 1. Hero Section */}
      <PricingHeroSection />

      {/* 2. Every Plan Comes Fully Loaded */}
      <EveryPackageSection />

      {/* 3. Pricing Plans (Starter, Growth, Scale) */}
      <div id="pricing-plans" className="scroll-mt-20">
        <Pricing data={PRICING_TIERS_DATA} />
      </div>

      {/* 4. Side-by-Side Comparison Table */}
      <ComparisonTableSection />

      {/* 5. Consultation CTA Banner */}
      <section className="pb-[60px] sm:pb-[80px] lg:pb-[120px] bg-white">
        <div className="container">
          <PromoBanner
            variant="center"
            showBorder={false}
            glowVariant="yellow"
            showIcon={false}
            title={CTA_BANNER_DATA.title}
            description={CTA_BANNER_DATA.description}
            primaryButton={CTA_BANNER_DATA.primaryButton}
            secondaryButton={CTA_BANNER_DATA.secondaryButton}
          />
        </div>
      </section>

      {/* 6. Why Choose Weezard Over Others */}
      <WhyChooseSection />

      {/* 7. Beyond Websites: Services Highlight */}
      <ServicesHighlightSection />

      {/* 8. Solutions: Built to Grow With You */}
      <SolutionsSection />

      {/* 9. Want a Custom Plan? Banner */}
      <CustomPlanSection />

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
          <ReadyToBuildSection />

          {/* 11. 50% Off Growth Plan Limited Offer */}
          <LimitedOfferSection />

          {/* 12. FAQ & Conclusion with 65237:7067 (#903DD1) & 65237:7066 (#EAD53F) anchored directly to FAQ */}
          <Faq
            data={PRICING_FAQ_DATA}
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
        </div>
      </div>
    </main>
  );
}
