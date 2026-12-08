"use client";

/**
 * Hero Content Component
 *
 * Left column of the About Us hero section:
 * - Page H1 heading ("Who We Are") with GSAP blur + upward text reveal
 * - Agency positioning paragraph
 * - Primary pill CTA ("See Our Services") linking via i18n routing
 */

import React, { useEffect, useRef } from "react";
import { GoArrowUpRight } from "react-icons/go";
import { Button } from "@/app/[locale]/components/ui/button";
import { Link } from "@/lib/i18n/routing";
import { gsap, animateTextReveal } from "@/lib/animations/gsap";

export interface AboutHeroContentProps {
  badge?: string;
  title?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function HeroContent({
  badge,
  title = "Who We Are",
  description = "Weezard is a dedicated IT and digital services agency built for small businesses. We help brands get online, grow their visibility, and turn ideas into impact—without the hassle. Whether you're starting fresh or looking to upgrade, our full-service approach ensures every piece—from your website to your marketing—works in sync. We deliver quality work, quietly and reliably, under your branding.",
  ctaLabel = "See Our Services",
  ctaHref = "/services",
}: AboutHeroContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Layer 1 hero choreography: headline at 0ms, subtitle at 150ms, CTA at 250ms
      if (titleRef.current) {
        animateTextReveal(titleRef.current, { duration: 0.85, delay: 0, y: 32, blur: 8 });
      }
      if (bodyRef.current) {
        animateTextReveal(bodyRef.current, { duration: 0.85, delay: 0.15, y: 24, blur: 6 });
      }
      if (ctaRef.current) {
        animateTextReveal(ctaRef.current, { duration: 0.75, delay: 0.25, y: 20, blur: 4 });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="mx-auto max-w-[600px] text-left lg:mx-0">
      {badge && (
        <span className="mb-[12px] inline-flex rounded-full bg-blue/10 px-[14px] py-[4px] font-dm-sans text-[13px] font-semibold uppercase tracking-wide text-blue">
          {badge}
        </span>
      )}
      <h1
        ref={titleRef}
        className="font-dm-sans text-[48px] font-bold leading-[54px] tracking-[-0.03em] text-navy sm:text-[52px] lg:text-[72px] lg:leading-[85px]"
      >
        {title}
      </h1>

      <p
        ref={bodyRef}
        className="mt-[12px] font-manrope text-[15px] font-normal leading-[1.6] text-secondary sm:text-[18px] lg:mt-[16px] lg:text-[24px] lg:leading-[36px]"
      >
        {description}
      </p>

      <div ref={ctaRef} className="mt-[28px] lg:mt-[45px]">
        <Button
          variant="default"
          size="lg"
          className="h-[48px] w-full rounded-full bg-blue px-[24px] font-dm-sans text-[15px] font-semibold leading-[20px] text-white shadow-[0_9px_45px_rgba(0,100,210,0.37)] transition-colors hover:bg-blue/90 sm:h-[60px] sm:w-auto sm:px-[27px] sm:text-[16px]"
          asChild
        >
          <Link href={ctaHref}>
            <span>{ctaLabel}</span>
            <GoArrowUpRight className="!h-[22px] !w-[22px]" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
