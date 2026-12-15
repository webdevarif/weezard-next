"use client";

/**
 * Every Package Section
 *
 * Implements Figma node `65385:7177` ("Every Package") showing what every
 * Weezard plan includes out of the box, paired with ambient blurred accents
 * and Layer 2 scroll-triggered reveals.
 */

import React, { useEffect, useRef } from "react";
import {
  gsap,
  animateTextReveal,
  animateStagger,
} from "@/lib/animations/gsap";
import { EVERY_PACKAGE_DATA } from "../../data/pricingData";
import { IncludedFeaturesCard } from "./components/IncludedFeaturesCard";
import { PackageShowcaseImage } from "./components/PackageShowcaseImage";

export interface EveryPackageSectionProps {
  title?: string;
  description?: string;
  photo?: { src: string; alt?: string };
  priceTag?: { src: string; alt?: string };
  items?: string[];
}

export function EveryPackageSection({
  title = EVERY_PACKAGE_DATA.title,
  description = EVERY_PACKAGE_DATA.description,
  photo,
  priceTag,
  items,
}: EveryPackageSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Layer 2: Section title & description reveal when scrolled into view
      if (titleRef.current) {
        animateTextReveal(titleRef.current, {
          scrollTrigger: true,
          y: 26,
          blur: 6,
        });
      }
      if (descRef.current) {
        animateTextReveal(descRef.current, {
          scrollTrigger: true,
          delay: 0.12,
          y: 20,
          blur: 5,
        });
      }

      // Layer 2: Staggered feature list reveal
      if (listRef.current) {
        const tween = animateStagger(listRef.current, "[data-stagger-item]", {
          stagger: 0.08,
          duration: 0.65,
        });
        tween.pause();
        gsap.to(tween, {
          progress: 1,
          duration: tween.totalDuration(),
          ease: "none",
          scrollTrigger: {
            trigger: listRef.current,
            start: "top 82%",
            once: true,
          },
        });
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-[60px] sm:py-[80px] lg:py-[120px] bg-white"
    >
      {/* Ambient Background Glows matching Figma Group 1413375561 */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden opacity-30"
      >
        <span className="absolute -top-[180px] -right-[160px] w-[500px] h-[500px] lg:w-[702px] lg:h-[702px] rounded-full bg-[#86DDF1] blur-[180px]" />
        <span className="absolute top-[40%] -right-[120px] w-[380px] h-[380px] lg:w-[506px] lg:h-[506px] rounded-full bg-yellow/80 blur-[180px]" />
        <span className="absolute -bottom-[140px] -left-[160px] w-[360px] h-[360px] lg:w-[454px] lg:h-[454px] rounded-full bg-purple blur-[180px]" />
      </div>

      <div className="container relative z-10">
        {/* Section Header */}
        <div className="max-w-[984px] mx-auto text-center mb-[36px] lg:mb-[40px]">
          <h2
            ref={titleRef}
            className="font-dm-sans font-bold text-[30px] sm:text-[38px] lg:text-title-2 leading-[1.2] tracking-[-0.02em] text-navy"
          >
            {title}
          </h2>
          <p
            ref={descRef}
            className="font-manrope font-normal text-[16px] sm:text-[17px] lg:text-heading-2 leading-[1.5] text-secondary mt-[16px]"
          >
            {description}
          </p>
        </div>

        {/* 2-Column Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[590fr_690fr] gap-[24px] lg:gap-[40px] items-stretch">
          <IncludedFeaturesCard listRef={listRef} items={items} priceTag={priceTag} />
          <PackageShowcaseImage photo={photo} />
        </div>
      </div>
    </section>
  );
}
