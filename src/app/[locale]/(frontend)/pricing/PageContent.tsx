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

      {/* 10. Ready to Build Showcase */}
      <ReadyToBuildSection />

      {/* 11. 50% Off Growth Plan Limited Offer */}
      <LimitedOfferSection />

      {/* 12. FAQ & Conclusion */}
      <Faq
        data={PRICING_FAQ_DATA}
        shapes={
          <>
            <span className="hidden lg:inline-block bg-[#86DDF1] w-[565px] aspect-[6/10] rounded-[50%] opacity-20 blur-[300px] absolute top-0 start-0 -z-[1]" />
            <span className="hidden lg:inline-block bg-[#EAD53F] opacity-15 w-[500px] aspect-[6/10] rounded-[50%] blur-[250px] absolute top-[10%] -end-[10%] -z-[1]" />
            <span className="inline-block bg-purple h-[230px] w-[230px] lg:h-[450px] lg:max-h-[45vw] lg:max-w-[30vw] lg:w-[365px] rounded-[50%] blur-[200px] absolute bottom-[20%] start-0 lg:start-auto lg:bottom-0 lg:end-0 -z-[1] opacity-15" />
          </>
        }
      />
    </main>
  );
}
