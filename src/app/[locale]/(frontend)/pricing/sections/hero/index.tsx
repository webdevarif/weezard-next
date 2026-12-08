"use client";

/**
 * Pricing Hero Section
 *
 * Implements Figma node `65385:7176` ("Hero") with:
 * - Soft luminous light-blue/sky gradient backdrop and top ambient glow
 * - Layer 1 GSAP entrance (`animateTextReveal` + staggered subtitle/CTA reveal)
 * - Layer 3 GSAP scroll parallax on surrounding 3D floating badges
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import {
  gsap,
  animateTextReveal,
  animateParallax,
} from "@/lib/animations/gsap";
import BgShapeLeft from "./assets/bg-shape-left.svg";
import BgShapeRight from "./assets/bg-shape-right.svg";
import {
  HeroFloatingAssets,
  HeroFloatingAssetsMobile,
} from "./components/HeroFloatingAssets";
import { HeroHeadline } from "./components/HeroHeadline";

export interface PricingHeroSectionProps {
  badge?: string;
  title?: string;
  subtitle?: string;
  accentImage?: { src: string; alt?: string };
  floatingImages?: { src: string; alt?: string }[];
}

export function PricingHeroSection({
  badge,
  title,
  subtitle,
  accentImage,
  floatingImages,
}: PricingHeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Layer 1: Headline blur + upward slide reveal at 0ms
      if (titleRef.current) {
        animateTextReveal(titleRef.current, { duration: 0.85, y: 28, blur: 8 });
      }

      // Layer 1: Subtitle & CTA staggered entrance at 150ms / 280ms
      if (subtitleRef.current) {
        animateTextReveal(subtitleRef.current, {
          duration: 0.75,
          delay: 0.15,
          y: 24,
          blur: 6,
        });
      }
      if (ctaWrapRef.current) {
        gsap.fromTo(
          ctaWrapRef.current,
          { opacity: 0, y: 20, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.7,
            delay: 0.28,
            ease: "power3.out",
          }
        );
      }

      // Layer 3: Scroll-linked parallax for surrounding floating illustrations
      const parallaxNodes = section.querySelectorAll<HTMLElement>("[data-parallax-y]");
      parallaxNodes.forEach((node) => {
        const yPercent = Number(node.dataset.parallaxY || "-12");
        animateParallax(node, { yPercent, trigger: section, scrub: 1 });
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[linear-gradient(180deg,_#FFFFFF_0%,_#F5F7FA_100%)] pt-[60px] pb-0 md:pt-[135px] md:pb-[100px] lg:pt-[156px] lg:pb-[130px]"
    >
      {/* Ambient Radial Sky/Blue Backdrops & Organic Curved Shapes matching Figma 65385:7176 */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        {/* Top-left & top-right ambient radial washes (Rectangle 8910) */}
        <span className="absolute -top-[120px] -left-[120px] w-[360px] h-[360px] md:-top-[160px] md:-left-[160px] md:w-[520px] md:h-[520px] lg:w-[760px] lg:h-[760px] rounded-full bg-[#9577FE]/20 md:bg-[#9577FE]/12 blur-[110px] md:blur-[130px]" />
        <span className="absolute -top-[120px] -right-[100px] w-[360px] h-[360px] md:-top-[180px] md:-right-[120px] md:w-[520px] md:h-[520px] lg:w-[780px] lg:h-[780px] rounded-full bg-[#77BEFE]/35 md:bg-[#77BEFE]/28 blur-[110px] md:blur-[130px]" />
        {/* Top-center purple-blue glow (Ellipse 106: 1128x71px) */}
        <span className="absolute top-0 left-1/2 -translate-x-1/2 w-[90%] max-w-[1128px] h-[71px] rounded-full bg-[linear-gradient(90deg,rgba(48,92,216,0.18)_0%,rgba(144,61,209,0.18)_50%,rgba(48,92,216,0.18)_100%)] blur-[70px]" />

        {/* Left organic curved vector shape (Desktop/Tablet) */}
        <Image
          src={BgShapeLeft}
          alt=""
          className="hidden md:block absolute -left-[340px] xl:-left-[280px] 2xl:-left-[200px] -top-[280px] w-[720px] xl:w-[880px] h-auto opacity-85"
        />

        {/* Right organic curved vector shape (Desktop/Tablet) */}
        <Image
          src={BgShapeRight}
          alt=""
          className="hidden md:block absolute -right-[320px] xl:-right-[260px] 2xl:-right-[180px] top-[60px] w-[640px] xl:w-[780px] h-auto opacity-85"
        />
      </div>

      {/* Floating 3D Assets */}
      <HeroFloatingAssets floatingImages={floatingImages} />

      {/* Centered Hero Copy & CTA */}
      <div className="container relative z-10">
        <HeroHeadline
          titleRef={titleRef}
          subtitleRef={subtitleRef}
          ctaWrapRef={ctaWrapRef}
          badge={badge}
          title={title}
          subtitle={subtitle}
          accentImage={accentImage}
        />
        <HeroFloatingAssetsMobile />
      </div>
    </section>
  );
}
