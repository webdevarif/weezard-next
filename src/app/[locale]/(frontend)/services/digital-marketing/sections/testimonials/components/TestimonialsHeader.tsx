"use client";

import React, { useEffect, useRef } from "react";
import { gsap, animateTextReveal } from "@/lib/animations/gsap";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";

interface TestimonialsHeaderProps {
  title: string;
  subtitle: string;
}

/**
 * TestimonialsHeader Component
 *
 * Strict Figma Pixel-Perfect Sizing:
 * - Title: 45px DM Sans Bold, line-height 54px, letter-spacing -0.02em, color #092856, centered
 * - Subtitle: 18px Manrope Regular, line-height 27px, color #495162, centered
 * - Container max-width: 848px
 * - Layer 2 GSAP `animateTextReveal` on scroll
 */
export const TestimonialsHeader: React.FC<TestimonialsHeaderProps> = ({
  title,
  subtitle,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, { duration: 0.85, y: 28, blur: 6, scrollTrigger: true });
      }
      if (subtitleRef.current) {
        animateTextReveal(subtitleRef.current, { duration: 0.8, delay: 0.12, y: 22, blur: 4, scrollTrigger: true });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="flex flex-col items-center text-center gap-[10px] sm:gap-4 max-w-[848px] mx-auto select-none"
    >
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
          align="center"
          className="font-manrope font-normal text-[14px] leading-[22px] sm:text-[18px] lg:leading-[27px] text-[#495162]"
        />
      </div>
    </div>
  );
};

export default TestimonialsHeader;
