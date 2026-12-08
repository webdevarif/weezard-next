"use client";

import React, { useEffect, useRef } from "react";
import { PillButton } from "@/app/[locale]/components/ui/pill-button";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";
import { gsap, animateTextReveal } from "@/lib/animations/gsap";

interface ProcessLeftContentProps {
  title: string;
  subtitle: string;
  cta?: {
    label: string;
    href: string;
  };
}

/**
 * ProcessLeftContent Component
 *
 * Sticky/Static left column matching Figma 64912:2856 & 64913:2898:
 * - Title: 45px DM Sans Bold (#FFFFFF)
 * - Description: 18px Manrope Regular (#FFFFFF)
 * - Purple CTA: "Talk to a Marketing Expert ↗" (#903DD1 filled pill button)
 * - Layer 2 GSAP `animateTextReveal` on scroll
 */
export const ProcessLeftContent: React.FC<ProcessLeftContentProps> = ({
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
    <div ref={containerRef} className="flex flex-col items-start gap-[36px] w-full max-w-[536px]">
      <div className="flex flex-col gap-[10px] lg:gap-4 w-full">
        <h2
          ref={titleRef}
          className="font-dm-sans font-bold text-[32px] leading-[45px] sm:text-4xl lg:text-[45px] text-white lg:leading-[54px] tracking-[-0.02em]"
        >
          {title}
        </h2>
        <div ref={subtitleRef} className="w-full">
          <ExpandableParagraph
            text={subtitle}
            lines={3}
            variant="yellow"
            align="left"
            className="font-manrope font-normal text-[14px] leading-[22px] sm:text-lg text-white/95 lg:leading-[27px]"
          />
        </div>
      </div>

      {cta && (
        <div ref={ctaRef} className="w-full lg:w-auto flex-shrink-0">
          <PillButton
            href={cta.href}
            label={cta.label}
            variant="solid-purple"
            size="lg"
            className="w-full lg:w-auto lg:min-w-[278px] h-[48px] lg:h-[60px] text-[14px] lg:text-[16px] px-[24px] lg:px-[27px] py-[12px] lg:py-[18px]"
          />
        </div>
      )}
    </div>
  );
};

export default ProcessLeftContent;
