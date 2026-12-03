"use client";

import React, { useEffect, useRef } from "react";
import { gsap, animateTextReveal } from "@/lib/animations/gsap";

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
  const subtitleRef = useRef<HTMLParagraphElement>(null);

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
      className="flex flex-col items-center text-center gap-3 sm:gap-4 max-w-[848px] mx-auto select-none"
    >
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
  );
};

export default TestimonialsHeader;
