/**
 * Why Choose Us Section for Services / Web Design Page
 * 
 * Pixel-perfect clone conforming 100% to Figma specifications:
 * - Left column: High-res office collaboration banner (635px) + floating 'Talk to Our Experts' CTA.
 * - Right column: Section header + 4 vertically stacked soft-colored feature cards with dual-tone icons (635px).
 * - Exact 50px desktop column gap, conforming to the 1320px Figma artboard.
 */

"use client";

import React from "react";
import { StaticImageData } from "next/image";
import WhyChooseUsBanner from "./components/WhyChooseUsBanner";
import WhyChooseUsHeader from "./components/WhyChooseUsHeader";
import FeatureCardsList from "./components/FeatureCardsList";

export interface WhyChooseUsSectionProps {
  bannerImage?: StaticImageData | string;
  title?: string;
  description?: string;
  cta?: { label: string; href: string };
  items?: Array<{
    title: string;
    description: string;
    icon?: string;
  }>;
}

export const WhyChooseUsSection: React.FC<WhyChooseUsSectionProps> = ({
  bannerImage,
  title,
  description,
  cta,
  items,
}) => {
  return (
    <section className="relative py-[60px] sm:py-[75px] lg:py-[105px] bg-white overflow-x-clip">
      {/* Desktop Ambient Glows (Figma 64724:8468) */}
      <div aria-hidden="true" className="hidden lg:block pointer-events-none absolute inset-0 opacity-30 overflow-hidden">
        <span className="absolute top-[10%] left-[8%] w-[506px] h-[506px] rounded-full bg-[#EAD53F] opacity-80 blur-[250px]" />
        <span className="absolute top-[35%] left-[42%] w-[454px] h-[454px] rounded-full bg-[#903DD1] blur-[300px]" />
        <span className="absolute bottom-[5%] right-[5%] w-[702px] h-[702px] rounded-full bg-[#86DDF1] blur-[300px]" />
      </div>
      <div className="relative z-10 max-w-[1360px] 2xl:max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-[50px] items-center">
          {/* Left Column (Desktop) / Bottom (Mobile): Photo Banner (6 cols) */}
          <div className="order-2 lg:order-1 lg:col-span-6 flex justify-center">
            <WhyChooseUsBanner bannerImage={bannerImage} cta={cta} />
          </div>

          {/* Right Column (Desktop) / Top (Mobile): Title, Narrative & 4 Colored Cards (6 cols) */}
          <div className="order-1 lg:order-2 lg:col-span-6 flex flex-col justify-center">
            <WhyChooseUsHeader title={title} description={description} />
            <FeatureCardsList items={items} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUsSection;
