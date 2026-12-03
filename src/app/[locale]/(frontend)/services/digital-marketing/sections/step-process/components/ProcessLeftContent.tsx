"use client";

import React, { useEffect, useRef } from "react";
import { PillButton } from "@/app/[locale]/components/ui/pill-button";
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
    <div ref={containerRef} className="flex flex-col items-start gap-7 sm:gap-9 max-w-[536px]">
      <div className="flex flex-col gap-4">
        <h2
          ref={titleRef}
          className="font-dm-sans font-bold text-3xl sm:text-4xl lg:text-[45px] text-white leading-tight lg:leading-[54px] tracking-[-0.02em]"
        >
          {title}
        </h2>
        <p
          ref={subtitleRef}
          className="font-manrope font-normal text-base sm:text-lg text-white/95 leading-relaxed lg:leading-[27px]"
        >
          {subtitle}
        </p>
      </div>

      {cta && (
        <div ref={ctaRef} className="flex-shrink-0 pt-2">
          <PillButton
            href={cta.href}
            label={cta.label}
            variant="solid-purple"
            size="lg"
            className="sm:min-w-[278px] h-[60px] px-[27px] py-[18px]"
          />
        </div>
      )}
    </div>
  );
};

export default ProcessLeftContent;
