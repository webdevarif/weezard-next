"use client";

/**
 * Comparison Table Section
 *
 * Implements Figma node `65229:8158` ("Comparison Table") with centered
 * title, descriptive subcopy, and interactive side-by-side plan matrix.
 */

import React, { useEffect, useRef } from "react";
import {
  gsap,
  animateTextReveal,
  animateStagger,
} from "@/lib/animations/gsap";
import { COMPARISON_TABLE_DATA } from "../../data/pricingData";
import { ComparisonMatrix } from "./components/ComparisonMatrix";

export function ComparisonTableSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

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

      if (bodyRef.current) {
        const tween = animateStagger(bodyRef.current, "[data-stagger-item]", {
          stagger: 0.045,
          duration: 0.55,
        });
        tween.pause();
        gsap.to(tween, {
          progress: 1,
          duration: tween.totalDuration(),
          ease: "none",
          scrollTrigger: {
            trigger: bodyRef.current,
            start: "top 85%",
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
      className="relative py-[60px] sm:py-[80px] lg:py-[120px] bg-white"
    >
      <div className="container">
        {/* Section Header */}
        <div className="max-w-[948px] mx-auto text-center mb-[36px] lg:mb-[50px]">
          <h2
            ref={titleRef}
            className="font-dm-sans font-bold text-[30px] sm:text-[38px] lg:text-title-2 leading-[1.2] tracking-[-0.02em] text-navy"
          >
            {COMPARISON_TABLE_DATA.title}
          </h2>
          <p
            ref={descRef}
            className="font-manrope font-normal text-[16px] sm:text-[17px] lg:text-heading-2 leading-[1.5] text-secondary mt-[16px]"
          >
            {COMPARISON_TABLE_DATA.description}
          </p>
        </div>

        {/* Plan Comparison Table */}
        <ComparisonMatrix bodyRef={bodyRef} />
      </div>
    </section>
  );
}
