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
import {
  WHY_CHOOSE_DATA,
  type WhyChooseRowItem,
} from "../../data/pricingData";
import { WhyChooseMatrix } from "./components/WhyChooseMatrix";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";

export interface WhyChooseSectionProps {
  title?: string;
  items?: { title: string; description?: string }[];
}

export function WhyChooseSection({
  title = WHY_CHOOSE_DATA.title,
  items,
}: WhyChooseSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const descMobileRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);

  const resolvedRows: WhyChooseRowItem[] =
    items && items.length > 0
      ? items.map((item, idx) => {
          const fallback = WHY_CHOOSE_DATA.rows[idx % WHY_CHOOSE_DATA.rows.length];
          return {
            ...fallback,
            criteria: item.title,
          };
        })
      : WHY_CHOOSE_DATA.rows;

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
      if (descMobileRef.current) {
        animateTextReveal(descMobileRef.current, {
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
        <div className="max-w-[886px] mx-auto text-center mb-[30px] lg:mb-[50px]">
          <h2
            ref={titleRef}
            className="font-dm-sans font-bold text-[32px] leading-[45px] tracking-normal sm:text-[38px] lg:text-title-2 lg:leading-[1.2] lg:tracking-[-0.02em] text-white"
          >
            {title}
          </h2>
          {/* Desktop Description */}
          <p
            ref={descRef}
            className="hidden md:block font-manrope font-normal text-[17px] lg:text-heading-2 leading-[1.5] text-white/90 mt-[16px]"
          >
            {WHY_CHOOSE_DATA.description}
          </p>
          {/* Mobile Expandable Description (Figma 65229:8343: Manrope 14px/22px) */}
          <div ref={descMobileRef} className="block md:hidden mt-[10px]">
            <ExpandableParagraph
              text={WHY_CHOOSE_DATA.description}
              lines={3}
              variant="yellow"
              align="center"
              className="font-manrope text-[14px] leading-[22px] text-white/85"
              buttonClassName="font-manrope font-medium text-[14px] leading-[20px] tracking-[-0.01em] text-[#EAD53F] underline"
            />
          </div>
        </div>

        {/* Comparison Matrix */}
        <WhyChooseMatrix rowsRef={rowsRef} rows={resolvedRows} />
      </div>
    </section>
  );
}
