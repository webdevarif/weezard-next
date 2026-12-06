"use client";

import React, { useEffect, useRef } from "react";
import { PillButton } from "@/app/[locale]/components/ui/pill-button";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";
import { gsap, animateTextReveal } from "@/lib/animations/gsap";

interface CaseStudiesHeaderProps {
  title: string;
  subtitle: string;
  cta?: {
    label: string;
    href: string;
  };
}

/**
 * CaseStudiesHeader Component
 *
 * Strict Figma Pixel-Perfect Implementation (Frame 1686558261):
 * - Width: 1320px, Height: 151px
 * - Left: Title 45px DM Sans Bold + Description 18px Manrope Regular
 * - Right: PillButton (outline variant): "Explore More Case Studies"
 * - Layer 2 GSAP `animateTextReveal` on scroll
 */
export const CaseStudiesHeader: React.FC<CaseStudiesHeaderProps> = ({
  title,
  subtitle,
  cta,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, { duration: 0.85, y: 28, blur: 6, scrollTrigger: true });
      }
      if (subtitleRef.current) {
        animateTextReveal(subtitleRef.current, { duration: 0.8, delay: 0.12, y: 22, blur: 4, scrollTrigger: true });
      }
      if (ctaRef.current) {
        animateTextReveal(ctaRef.current, { duration: 0.75, delay: 0.2, y: 18, blur: 2, scrollTrigger: true });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full flex flex-col lg:flex-row items-start lg:items-center justify-between gap-[24px] lg:gap-10"
    >
      {/* Left: Title & Description (width 613px) */}
      <div className="flex flex-col gap-[10px] sm:gap-4 max-w-[613px] w-full">
        <h2
          ref={titleRef}
          className="font-dm-sans font-bold text-[32px] leading-[45px] sm:text-[38px] lg:text-[45px] lg:leading-[54px] tracking-[-0.02em] text-[#092856]"
        >
          {title}
        </h2>
        <div ref={subtitleRef} className="w-full">
          <ExpandableParagraph
            text={subtitle}
            lines={3}
            variant="blue"
            align="left"
            className="font-manrope font-normal text-[14px] leading-[22px] sm:text-[18px] lg:leading-[27px] text-[#495162]"
          />
        </div>
      </div>

      {/* Right: Global PillButton */}
      {cta && (
        <div ref={ctaRef} className="w-full lg:w-auto flex-shrink-0">
          <PillButton
            href={cta.href}
            label={cta.label}
            variant="outline"
            size="lg"
            className="w-full lg:w-auto h-[48px] lg:h-[60px] text-[14px] lg:text-[16px]"
          />
        </div>
      )}
    </div>
  );
};

export default CaseStudiesHeader;
