"use client";

import React, { useEffect, useRef } from "react";
import { PillButton } from "@/app/[locale]/components/ui/pill-button";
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
  const subtitleRef = useRef<HTMLParagraphElement>(null);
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
      className="w-full flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 lg:gap-10"
    >
      {/* Left: Title & Description (width 613px) */}
      <div className="flex flex-col gap-3 sm:gap-4 max-w-[613px]">
        <h2
          ref={titleRef}
          className="font-dm-sans font-bold text-[30px] sm:text-[38px] lg:text-[45px] leading-tight lg:leading-[54px] tracking-[-0.02em] text-[#092856]"
        >
          {title}
        </h2>
        <p
          ref={subtitleRef}
          className="font-manrope font-normal text-base sm:text-[18px] leading-relaxed lg:leading-[27px] text-[#495162]"
        >
          {subtitle}
        </p>
      </div>

      {/* Right: Global PillButton */}
      {cta && (
        <div ref={ctaRef} className="flex-shrink-0">
          <PillButton
            href={cta.href}
            label={cta.label}
            variant="outline"
            size="lg"
          />
        </div>
      )}
    </div>
  );
};

export default CaseStudiesHeader;
