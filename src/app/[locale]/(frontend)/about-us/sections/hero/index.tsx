"use client";

/**
 * About Us Hero Section
 *
 * Matches Figma node `65381:6849` ("Hero"):
 * - Full-width light gradient canvas with subtle architectural line pattern
 * - 2-column responsive layout (copy + CTA on left, isometric illustration on right)
 * - Extra bottom padding on desktop so the overlapping Counter banner nests cleanly
 */

import React from "react";
import { HeroBackground } from "./components/HeroBackground";
import { HeroContent } from "./components/HeroContent";
import { HeroVisual } from "./components/HeroVisual";

export interface AboutHeroProps {
  badge?: string;
  title?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  imageSrc?: string;
  imageAlt?: string;
}

export default function AboutHero({
  badge,
  title,
  description,
  ctaLabel,
  ctaHref,
  imageSrc,
  imageAlt,
}: AboutHeroProps) {
  return (
    <section className="relative z-0 overflow-hidden pt-[48px] pb-[72px] sm:pt-[64px] sm:pb-[88px] lg:pt-[79px] lg:pb-[122px]">
      <HeroBackground />

      <div className="container">
        <div className="grid grid-cols-1 items-center gap-[40px] lg:grid-cols-[600px_1fr] lg:gap-[80px] xl:gap-[115px]">
          <HeroContent
            badge={badge}
            title={title}
            description={description}
            ctaLabel={ctaLabel}
            ctaHref={ctaHref}
          />
          <HeroVisual imageSrc={imageSrc} imageAlt={imageAlt} />
        </div>
      </div>
    </section>
  );
}
