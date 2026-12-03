"use client";

/**
 * Why Choose Weezard Over Others Section
 *
 * Implements Figma node `65178:6277` ("Why Choose Weezard Over Others")
 * on a full-bleed `bg-navy` canvas with Layer 2 GSAP scroll reveals.
 */

import React, { useEffect, useRef } from "react";
import {
  gsap,
  animateTextReveal,
  animateStagger,
} from "@/lib/animations/gsap";
import { WHY_CHOOSE_DATA } from "../../data/pricingData";
import { WhyChooseMatrix } from "./components/WhyChooseMatrix";

export function WhyChooseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);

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

      if (rowsRef.current) {
        const tween = animateStagger(rowsRef.current, "[data-stagger-item]", {
          stagger: 0.08,
          duration: 0.6,
        });
        tween.pause();
        gsap.to(tween, {
          progress: 1,
          duration: tween.totalDuration(),
          ease: "none",
          scrollTrigger: {
            trigger: rowsRef.current,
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
      className="relative bg-navy text-white py-[60px] sm:py-[80px] lg:py-[120px] overflow-hidden"
    >
      <div className="container">
        {/* Section Header */}
        <div className="max-w-[886px] mx-auto text-center mb-[36px] lg:mb-[50px]">
          <h2
            ref={titleRef}
            className="font-dm-sans font-bold text-[30px] sm:text-[38px] lg:text-title-2 leading-[1.2] tracking-[-0.02em] text-white"
          >
            {WHY_CHOOSE_DATA.title}
          </h2>
          <p
            ref={descRef}
            className="font-manrope font-normal text-[16px] sm:text-[17px] lg:text-heading-2 leading-[1.5] text-white/90 mt-[16px]"
          >
            {WHY_CHOOSE_DATA.description}
          </p>
        </div>

        {/* Comparison Matrix */}
        <WhyChooseMatrix rowsRef={rowsRef} />
      </div>
    </section>
  );
}
