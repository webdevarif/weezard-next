"use client";

import React, { useEffect, useRef } from "react";
import { PillButton } from "@/app/[locale]/components/ui/pill-button";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";
import { gsap, animateTextReveal } from "@/lib/animations/gsap";

interface FeaturesHeaderProps {
  title: string;
  subtitle: string;
  cta?: {
    label: string;
    href: string;
  };
}

/**
 * FeaturesHeader Component
 *
 * Header layout for Why Digital Marketing section:
 * - Left side: 800px max width bold title (45px DM Sans) + subtitle (18px Manrope).
 * - Right side: Dynamic global PillButton "Explore More Case Studies ↗".
 * - Layer 2 GSAP `animateTextReveal` on scroll
 */
export const FeaturesHeader: React.FC<FeaturesHeaderProps> = ({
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
      className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 lg:gap-12 mb-[20px] lg:mb-14"
    >
      {/* Left: Title & Description */}
      <div className="flex flex-col items-start gap-[10px] lg:gap-4 max-w-[800px]">
        <h2
          ref={titleRef}
          className="font-dm-sans font-bold text-[32px] leading-[45px] sm:text-4xl lg:text-[45px] text-[#092856] lg:leading-[54px] tracking-[-0.02em]"
        >
          {title}
        </h2>
        <div ref={subtitleRef} className="w-full">
          <ExpandableParagraph
            text={subtitle}
            lines={3}
            variant="blue"
            align="left"
            className="font-manrope font-normal text-[14px] leading-[21px] sm:text-lg text-[#495162] lg:leading-[27px]"
          />
        </div>
      </div>

      {/* Right: Global Reusable Pill Button (desktop only per Figma 65061:4593) */}
      {cta && (
        <div ref={ctaRef} className="hidden lg:block flex-shrink-0 self-start lg:self-center">
          <PillButton
            href={cta.href}
            label={cta.label}
            variant="outline"
            hoverVariant="dark"
            size="lg"
          />
        </div>
      )}
    </div>
  );
};

export default FeaturesHeader;
