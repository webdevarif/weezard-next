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

export function SolutionsSection() {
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
      {/* Ambient Soft Pink/Magenta Glow matching Figma Mask group 65166:6983 */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-[280px] -right-[120px] w-[620px] h-[620px] lg:w-[980px] lg:h-[980px] rounded-full bg-[#FF0066]/10 blur-[140px]"
      />

      <div className="container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[40px] lg:gap-[60px] items-center">
          {/* Left Copy */}
          <div className="max-w-[536px]">
            <h2
              ref={titleRef}
              className="font-dm-sans font-bold text-[30px] sm:text-[38px] lg:text-title-2 leading-[1.2] tracking-[-0.02em] text-navy"
            >
              {SOLUTIONS_DATA.title}
            </h2>
            <p
              ref={descRef}
              className="font-dm-sans font-normal text-[18px] sm:text-[20px] lg:text-heading-1 leading-[1.33] text-secondary mt-[16px]"
            >
              {SOLUTIONS_DATA.description}
            </p>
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
