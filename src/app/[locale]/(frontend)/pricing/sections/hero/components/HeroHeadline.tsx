"use client";

/**
 * HeroHeadline Component
 *
 * Renders the centered Pricing Hero badge ("Starting at just $99"),
 * main H1 with inline 3D "SEO" accent graphic, value-proposition subtitle,
 * and magnetic primary CTA button.
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { GoArrowUpRight } from "react-icons/go";
import { Button } from "@/app/[locale]/components/ui/button";
import { animateMagnetic } from "@/lib/animations/gsap";
import { PRICING_HERO_DATA } from "../../../data/pricingData";
import HeroSeoAccent from "../assets/hero-title-accent.png";
import SafeMediaImage from "@/components/media/SafeMediaImage";

export interface HeroHeadlineProps {
  /** Ref wired to the H1 element for Layer 1 text reveal */
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  /** Ref wired to the subtitle element for staggered entrance */
  subtitleRef: React.RefObject<HTMLParagraphElement | null>;
  /** Ref wired to the CTA wrapper for entrance animation */
  ctaWrapRef: React.RefObject<HTMLDivElement | null>;
  badge?: string;
  title?: string;
  subtitle?: string;
  accentImage?: { src: string; alt?: string };
}

export function HeroHeadline({
  titleRef,
  subtitleRef,
  ctaWrapRef,
  badge = PRICING_HERO_DATA.badge,
  title,
  subtitle = PRICING_HERO_DATA.description,
  accentImage,
}: HeroHeadlineProps) {
  const magneticBtnRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = magneticBtnRef.current;
    if (!el) return;
    // Apply subtle magnetic pointer pull (Layer 4)
    return animateMagnetic(el, 0.22);
  }, []);

  const handleScrollToPlans = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("pricing-plans");
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const defaultFullTitle = `${PRICING_HERO_DATA.titleStart} ${PRICING_HERO_DATA.titleEnd}`;
  const isDefaultTitle = !title || title === defaultFullTitle;

  return (
    <div className="relative z-10 flex flex-col items-center text-center max-w-[958px] mx-auto">
      {/* Price Highlight Badge (Desktop/Tablet only, hidden on mobile per Figma 65229:6718) */}
      <div className="hidden md:block mb-[32px] lg:mb-[34px]">
        <span className="inline-flex items-center justify-center rounded-[16px] px-[18px] py-[10px] bg-[linear-gradient(90deg,_rgba(48,92,216,0.05)_5.65%,_rgba(48,92,216,0.31)_100%)] text-blue font-dm-sans font-medium text-[22px] lg:text-[24px] leading-[1.33]">
          {badge}
        </span>
      </div>

      {/* Main Hero Headline with inline 3D SEO Graphic */}
      <h1
        ref={titleRef}
        className="font-dm-sans font-bold text-[48px] leading-[54px] sm:text-[52px] md:text-[62px] lg:text-title-hero-sm sm:leading-[1.18] tracking-[-0.01em] lg:tracking-[-0.02em] text-navy mb-[10px] sm:mb-[16px]"
      >
        {isDefaultTitle ? (
          <>
            {PRICING_HERO_DATA.titleStart}{" "}
            <span className="relative inline-flex items-center justify-center align-middle mx-[4px] sm:mx-[6px] -mt-[4px]">
              {accentImage?.src ? (
                <SafeMediaImage
                  asset={{
                    secureUrl: accentImage.src,
                    altText: accentImage.alt || "SEO",
                  }}
                  alt={accentImage.alt || "SEO"}
                  width={140}
                  height={72}
                  priority
                  className="w-[88px] sm:w-[106px] md:w-[126px] lg:w-[140px] h-auto inline-block"
                />
              ) : (
                <Image
                  src={HeroSeoAccent}
                  alt="SEO"
                  className="w-[88px] sm:w-[106px] md:w-[126px] lg:w-[140px] h-auto inline-block"
                  priority
                />
              )}
            </span>{" "}
            {PRICING_HERO_DATA.titleEnd}
          </>
        ) : (
          title
        )}
      </h1>

      {/* Hero Subtitle */}
      <p
        ref={subtitleRef}
        className="font-manrope font-normal text-[16px] sm:text-[20px] lg:text-[24px] leading-[27px] sm:leading-[1.5] text-secondary max-w-[958px]"
      >
        {subtitle}
      </p>

      {/* Primary Magnetic CTA */}
      <div ref={ctaWrapRef} className="mt-[28px] lg:mt-[45px] w-full sm:w-auto">
        <Button
          asChild
          variant="default"
          className="w-full sm:w-auto bg-blue hover:bg-blue/90 text-white rounded-full h-[48px] sm:h-[60px] px-[27px] py-[12px] sm:py-[18px] font-dm-sans font-semibold text-[16px] leading-[20px] shadow-[0_9px_45px_rgba(0,100,210,0.37)] transition-colors"
        >
          <a
            ref={magneticBtnRef}
            href={PRICING_HERO_DATA.ctaHref}
            onClick={handleScrollToPlans}
            className="inline-flex items-center gap-[6px]"
          >
            <span>{PRICING_HERO_DATA.ctaLabel}</span>
            <GoArrowUpRight className="!w-[20px] !h-[20px]" />
          </a>
        </Button>
      </div>
    </div>
  );
}
