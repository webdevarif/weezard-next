/**
 * HeroHeading Component
 *
 * Renders the "Explore our Collection" page headline with GSAP Layer 1
 * blur-and-slide text reveal animation and proper gsap.context() cleanup.
 */

"use client";

import React, { useEffect, useRef } from "react";
import { animateTextReveal, gsap } from "@/lib/animations/gsap";

interface HeroHeadingProps {
  /** Headline copy */
  title?: string;
}

/**
 * Displays the primary DM Sans 72px/700 page title for the Portfolio Index.
 */
export const HeroHeading: React.FC<HeroHeadingProps> = ({
  title = "Explore our Collection",
}) => {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      animateTextReveal(el, {
        y: 36,
        blur: 8,
        duration: 0.85,
      });
    }, headingRef);

    return () => ctx.revert();
  }, []);

  return (
    <h1
      ref={headingRef}
      className="font-dm-sans font-bold text-[48px] leading-[54px] sm:text-[52px] lg:text-[64px] xl:text-[72px] sm:leading-[1.18] tracking-[-0.02em] text-navy text-left mb-6 sm:mb-8 lg:mb-10"
    >
      {title}
    </h1>
  );
};
