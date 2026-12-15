"use client";

/**
 * Portfolio Single Hero Section
 *
 * Full-bleed case study hero matching Figma node 68297:36332 / 68297:36333:
 * - Background showcase image with navy vertical linear gradient overlay
 * - Centered DM Sans display title with GSAP Layer 1 blur + slide reveal
 * - Frosted-glass metadata bar (`Client`, `Date`, `Role`, `Website`) with stagger reveal
 * - Full `gsap.context()` cleanup on unmount
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import {
  gsap,
  animateTextReveal,
  animateStagger,
} from "@/lib/animations/gsap";
import { HeroMetadataBar } from "./components/HeroMetadataBar";
import type { CaseStudyHeroData } from "../../types";

interface PortfolioSingleHeroSectionProps {
  data: CaseStudyHeroData;
}

export default function PortfolioSingleHeroSection({
  data,
}: PortfolioSingleHeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const metaBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      // Layer 1: Headline reveal at 0ms
      if (titleRef.current) {
        animateTextReveal(titleRef.current, {
          duration: 0.85,
          delay: 0,
          y: 32,
          blur: 8,
        });
      }

      // Layer 1: Staggered metadata items inside the frosted bar at 180ms
      if (metaBarRef.current && !prefersReducedMotion) {
        animateStagger(metaBarRef.current, "[data-hero-meta-item]", {
          duration: 0.7,
          delay: 0.18,
          stagger: 0.08,
          ease: "power3.out",
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[509px] flex-col justify-end overflow-hidden bg-navy pb-[60px] pt-[123px] text-navy-foreground lg:min-h-[800px] lg:pb-[160px] lg:pt-[180px]"
    >
      {/* Background Showcase Image (solid bg-navy + gradient backdrop when null) */}
      {(() => {
        const bg = data.backgroundImage;
        const bgString = typeof bg === "string" ? bg.trim() : null;
        if (!bgString && (!bg || typeof bg === "string")) {
          return null;
        }
        return (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[305px] sm:h-[370px] lg:inset-0 lg:h-full">
            {bgString ? (
              <SafeMediaImage
                asset={{ secureUrl: bgString, altText: data.title }}
                alt={data.title}
                fill
                priority
                sizes="100vw"
                className="select-none object-cover object-[50%_20%] lg:object-center"
              />
            ) : (
              <Image
                src={bg as Exclude<typeof bg, string | null>}
                alt={data.title}
                fill
                priority
                sizes="100vw"
                className="select-none object-cover object-[50%_20%] lg:object-center"
              />
            )}
          </div>
        );
      })()}

      {/* Navy Linear Gradient Overlay matching Figma Rectangle 9041 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 lg:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(9, 40, 86, 0.10) 0%, rgba(9, 40, 86, 0.38) 36%, #092856 59%, #092856 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden lg:block"
        style={{
          background:
            "linear-gradient(180deg, rgba(9, 40, 86, 0.44) -29%, #092856 48.5%, #092856 100%)",
        }}
      />

      {/* Centered Title + Frosted Glass Metadata Bar (Figma max-width 1111px) */}
      <div className="container relative z-10 max-w-[1159px]">
        <h1
          ref={titleRef}
          className="mb-[24px] text-center font-dm-sans text-[48px] font-bold leading-[54px] tracking-[-0.02em] text-white sm:text-[52px] sm:leading-[1.18] lg:mb-[31px] lg:text-[72px] lg:leading-[85px]"
        >
          {data.title}
        </h1>

        {data.metadata.length > 0 && (
          <HeroMetadataBar ref={metaBarRef} items={data.metadata} />
        )}
      </div>
    </section>
  );
}
