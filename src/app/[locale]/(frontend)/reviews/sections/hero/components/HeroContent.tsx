/**
 * Reviews Hero Content Component
 *
 * Renders the left-hand column of the Reviews page hero:
 * display headline, descriptive subtitle, and primary CTA pill button
 * linking to the Services overview page.
 */

import React from "react";
import { PillButton } from "@/app/[locale]/components/ui/pill-button";

export interface HeroContentProps {
  /** Ref forwarded to the hero headline for GSAP Layer 1 text reveal. */
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  /** Ref forwarded to the subtitle paragraph for staggered entrance. */
  subtitleRef: React.RefObject<HTMLParagraphElement | null>;
  /** Ref forwarded to the CTA wrapper for entrance & magnetic hover. */
  ctaRef: React.RefObject<HTMLDivElement | null>;
  badge?: string;
  title?: string;
  subtitle?: string;
}

/**
 * Left column content block for the Reviews Hero section.
 */
export function HeroContent({
  headingRef,
  subtitleRef,
  ctaRef,
  badge,
  title = "Listen Directly from Our Past Clients",
  subtitle = "We take pride in building trust through results and transparency. Hear directly from the small business owners who've seen their brand grow with Weezard.",
}: HeroContentProps) {
  return (
    <div className="mx-auto flex max-w-[600px] flex-col items-start text-left lg:mx-0">
      <div className="flex flex-col gap-[8px] lg:gap-[16px]">
        {badge && (
          <span className="inline-flex w-fit rounded-full bg-blue/10 px-[14px] py-[4px] font-dm-sans text-[13px] font-semibold uppercase tracking-wide text-blue">
            {badge}
          </span>
        )}
        <h1
          ref={headingRef}
          className="font-dm-sans font-bold text-navy text-[48px] leading-[54px] sm:text-[52px] lg:text-[64px] xl:text-[72px] sm:leading-[1.15] xl:leading-[85px] tracking-[-0.02em]"
        >
          {title}
        </h1>

        <p
          ref={subtitleRef}
          className="font-manrope font-normal text-secondary text-[16px] sm:text-[20px] xl:text-[24px] leading-[1.55] xl:leading-[36px]"
        >
          {subtitle}
        </p>
      </div>

      {/* Primary CTA Pill Button matching Figma shadow & padding */}
      <div ref={ctaRef} className="mt-[28px] w-full sm:w-auto lg:mt-[45px]">
        <PillButton
          href="/services"
          label="See Our Services"
          variant="solid-blue"
          size="lg"
          className="w-full !min-h-[48px] h-[48px] sm:!min-h-[60px] sm:h-auto sm:w-auto justify-center shadow-[0_9px_45px_rgba(0,100,210,0.37)] hover:shadow-[0_12px_50px_rgba(0,100,210,0.45)]"
        />
      </div>
    </div>
  );
}
