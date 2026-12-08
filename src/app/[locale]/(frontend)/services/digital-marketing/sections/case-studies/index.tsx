"use client";

import React, { useEffect, useRef } from "react";
import { CaseStudiesHeader } from "./components/CaseStudiesHeader";
import { CaseStudiesShowcase } from "./components/CaseStudiesShowcase";
import { CaseStudiesSectionData } from "./data/caseStudiesData";
import { gsap, animateParallax } from "@/lib/animations/gsap";

interface DigitalMarketingCaseStudiesProps {
  data?: CaseStudiesSectionData;
}

/**
 * DigitalMarketingCaseStudies Component
 *
 * Section 7: "Real Businesses. Real Growth." (Case Studies & Impact)
 * Figma Specs:
 * - Main section container: 1320px width, 689px height, gap 28px between Header and Showcase
 * - Ambient background blur orbs (Group 1413375561, opacity 0.3) with GSAP `animateParallax`
 * - All text content dynamically sourced from content.ts
 */
export const DigitalMarketingCaseStudies: React.FC<DigitalMarketingCaseStudiesProps> = ({
  data,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const cyanGlowRef = useRef<HTMLDivElement>(null);
  const yellowGlowRef = useRef<HTMLDivElement>(null);
  const blueGlowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;
      if (cyanGlowRef.current) {
        animateParallax(cyanGlowRef.current, { yPercent: -12, trigger: sectionRef.current });
      }
      if (yellowGlowRef.current) {
        animateParallax(yellowGlowRef.current, { yPercent: 10, trigger: sectionRef.current });
      }
      if (blueGlowRef.current) {
        animateParallax(blueGlowRef.current, { yPercent: -15, trigger: sectionRef.current });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  if (!data) return null;

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-16 sm:py-20 lg:py-24 bg-white overflow-hidden"
    >
      {/* Mother Section Background Ambient Glow Orbs (Group 1413375561) */}
      <div
        className="absolute inset-0 pointer-events-none select-none overflow-hidden opacity-30"
        aria-hidden="true"
      >
        {/* Ellipse 105: Top-Right Cyan Glow (#86DDF1) */}
        <div
          ref={cyanGlowRef}
          className="absolute right-[-50px] top-0 w-[350px] sm:w-[495px] h-[260px] sm:h-[362px] rounded-full bg-[#86DDF1] blur-[150px]"
        />

        {/* Ellipse 103: Bottom-Center/Right Warm Yellow Glow (#EAD53F) */}
        <div
          ref={yellowGlowRef}
          className="absolute left-[58%] bottom-[12%] w-[280px] sm:w-[357px] h-[200px] sm:h-[261px] rounded-full bg-[#EAD53F] opacity-80 blur-[250px]"
        />

        {/* Ellipse 104: Bottom-Left Royal Blue Glow (#305CD8) */}
        <div
          ref={blueGlowRef}
          className="absolute left-0 bottom-0 w-[250px] sm:w-[320px] h-[180px] sm:h-[234px] rounded-full bg-[#305CD8] blur-[150px]"
        />
      </div>

      {/* Main Content Container (1320px width, gap 18px mobile / 28px desktop) */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1320px] flex flex-col gap-[18px] lg:gap-[28px]">
        {/* Top Header Row (Frame 1686558261) */}
        <CaseStudiesHeader
          title={data.header.title}
          subtitle={data.header.subtitle}
          cta={data.header.cta}
        />

        {/* Bottom Case Studies Showcase (Frame 1686558382) */}
        <CaseStudiesShowcase tabs={data.tabs} imageSrc={data.image} />
      </div>
    </section>
  );
};

export default DigitalMarketingCaseStudies;
