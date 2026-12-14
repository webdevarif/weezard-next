"use client";

import React, { useEffect, useRef } from "react";
import { PillButton } from "@/app/[locale]/components/ui/pill-button";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";
import { gsap, animateTextReveal } from "@/lib/animations/gsap";

interface StrategyHeaderCardProps {
  title?: string;
  subtitle?: string;
  ctaText?: string;
  ctaHref?: string;
}

/**
 * StrategyHeaderCard Component
 *
 * Frame 1686558376 from Figma:
 * - Width: 1320px, Height: 305px
 * - Background: #F1F5F8, Border Radius: 16px, Padding: 50px
 * - Title: 45px DM Sans Bold (#092856)
 * - Subtitle: 18px Manrope Regular (#495162)
 * - Button: Royal Blue (#305CD8) PillButton with arrow
 * - Layer 2 GSAP `animateTextReveal` on scroll
 */
export const StrategyHeaderCard: React.FC<StrategyHeaderCardProps> = ({
  title = "How We Craft Your Marketing Strategy",
  subtitle = "We follow a strategic process that balances creativity with data. We listen, research, plan, and execute campaigns that make sense for your industry and budget.",
  ctaText = "Start With a Free Strategy Call",
  ctaHref = "/contact-us",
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
      className="w-full rounded-[6px] lg:rounded-[16px] bg-[#F1F5F8] py-[40px] px-[20px] sm:p-10 lg:p-[50px] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-[20px] lg:gap-[40px] lg:shadow-sm"
    >
      {/* Left Content: Title & Subtitle */}
      <div className="flex flex-col gap-[10px] sm:gap-4 max-w-[570px] w-full">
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

      {/* Right Content: Pill CTA Button (48px mobile, 60px desktop, #305CD8) */}
      <div ref={ctaRef} className="flex-shrink-0 w-full sm:w-auto">
        <PillButton
          href={ctaHref}
          label={ctaText}
          variant="solid-blue"
          size="lg"
          className="w-full sm:w-auto sm:min-w-[312px] h-[48px] lg:h-[60px] text-[14px] lg:text-[16px] px-[24px] lg:px-[27px] py-[12px] lg:py-[18px]"
        />
      </div>
    </div>
  );
};

export default StrategyHeaderCard;
