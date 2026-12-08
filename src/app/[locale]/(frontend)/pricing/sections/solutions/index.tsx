"use client";

/**
 * Solutions ("Built to Grow With You") Section
 *
 * Implements Figma node `65178:6278` ("Solutions") on a full-bleed
 * `#EEF2F9` surface with subtle ambient magenta highlight and animated
 * growth illustration.
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import {
  gsap,
  animateTextReveal,
  animateParallax,
} from "@/lib/animations/gsap";
import { SOLUTIONS_DATA } from "../../data/pricingData";
import SolutionsGraphic from "./assets/solutions-growth-graphic.svg";
import SolutionsBgShape from "./assets/solutions-bg-shape.svg";
import SolutionsBgShapeMobile from "./assets/solutions-bg-shape-mobile.svg";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";

export interface SolutionsSectionProps {
  title?: string;
  subtitle?: string;
  items?: { title: string; description: string }[];
}

export function SolutionsSection({
  title = SOLUTIONS_DATA.title,
  subtitle = SOLUTIONS_DATA.description,
  items,
}: SolutionsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const graphicRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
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

      if (graphicRef.current) {
        animateParallax(graphicRef.current, {
          yPercent: -8,
          trigger: section,
          scrub: 1,
        });
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#EEF2F9] py-[60px] sm:py-[80px] lg:py-[74px]"
    >
      {/* Ambient Soft Pink/Magenta Organic Curved Vector — Desktop (Figma 65166:6983) */}
      <Image
        src={SolutionsBgShape}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none hidden lg:block absolute -top-[455px] left-[47.4%] w-[1122px] max-w-none h-auto"
      />

      {/* Ambient Soft Pink/Magenta Organic Curved Vector — Mobile (Figma 65342:13716) */}
      <Image
        src={SolutionsBgShapeMobile}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none lg:hidden absolute top-[229px] -left-[11px] w-[782px] max-w-none h-auto"
      />

      <div className="container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[40px] lg:gap-[60px] items-center">
          {/* Left Copy */}
          <div className="max-w-[536px] mx-auto lg:mx-0 text-left">
            <h2
              ref={titleRef}
              className="font-dm-sans font-bold text-[32px] leading-[45px] sm:text-[38px] lg:text-title-2 lg:leading-[1.2] tracking-normal lg:tracking-[-0.02em] text-navy"
            >
              {title}
            </h2>
            {/* Desktop Description */}
            <p
              ref={descRef}
              className="hidden md:block font-dm-sans font-normal text-[18px] sm:text-[20px] lg:text-heading-1 leading-[1.33] text-secondary mt-[16px]"
            >
              {subtitle}
            </p>
            {/* Mobile Expandable Description (Figma 65342:13705: Manrope 14px/22px) */}
            <div className="block md:hidden mt-[10px]">
              <ExpandableParagraph
                text={subtitle}
                lines={3}
                variant="blue"
                align="left"
                className="font-manrope text-[14px] leading-[22px] text-[#495162]"
                buttonClassName="font-manrope font-medium text-[14px] leading-[20px] text-[#305CD8]"
              />
            </div>

            {items && items.length > 0 && (
              <div className="mt-[24px] grid grid-cols-1 sm:grid-cols-2 gap-[14px]">
                {items.map((item, idx) => (
                  <div
                    key={`${item.title}-${idx}`}
                    className="rounded-[12px] bg-white/85 border border-solid border-[#DDE5F5] p-[16px]"
                  >
                    <h3 className="font-dm-sans font-bold text-[17px] leading-[1.35] text-navy">
                      {item.title}
                    </h3>
                    <p className="mt-[4px] font-manrope text-[14px] leading-[1.5] text-secondary">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Vector Illustration */}
          <div ref={graphicRef} className="flex justify-center lg:justify-end lg:pe-[6%]">
            <Image
              src={SolutionsGraphic}
              alt="Scalable business growth illustration"
              className="w-full max-w-[340px] sm:max-w-[400px] lg:max-w-[465px] h-auto"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
