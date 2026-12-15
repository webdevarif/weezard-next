/**
 * StepProcessSection Component
 * 
 * Our Step-by-Step Process for Building a Professional Website:
 * - Conforms 100% to Figma SVG design (Our Step-by-Step.txt)
 * - Light ice-blue background fill: #EEF2F9
 * - Header with value proposition and "Kickstart Your Project ↗" CTA
 * - 10-step horizontal timeline carousel with drag/scroll support
 * - Cards are clean white by default; hovering any card reveals the iridescent pastel background
 * - Connected bottom gradient progress track (#305CD8 to #903DD1)
 */

"use client";

import React, { useEffect, useRef } from "react";
import type { StaticImageData } from "next/image";
import { gsap } from "@/lib/animations/gsap";
import type { StepItemData } from "./types";
import StepProcessHeader from "./components/StepProcessHeader";
import StepProcessSlider from "./components/StepProcessSlider";
import StepProcessBottomCta from "./components/StepProcessBottomCta";

export interface StepProcessSectionProps {
  data?: {
    title?: string;
    description?: string;
    cta?: { label: string; href: string };
    hoverBg?: StaticImageData | string;
    steps?: StepItemData[];
  };
}

export const StepProcessSection: React.FC<StepProcessSectionProps> = ({
  data,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const sliderWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (sliderWrapRef.current) {
        gsap.fromTo(
          sliderWrapRef.current,
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sliderWrapRef.current,
              start: "top 86%",
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden pt-12 sm:pt-16 lg:pt-20 pb-14 sm:pb-18 lg:pb-20 bg-[#EEF2F9]"
    >
      <div className="max-w-[1360px] 2xl:max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-16">
        {/* Section Header */}
        <StepProcessHeader
          title={data?.title}
          description={data?.description}
          cta={data?.cta}
        />

        {/* 10-Step Process Slider with Timeline & Progress Track */}
        <div ref={sliderWrapRef}>
          <StepProcessSlider steps={data?.steps} hoverBg={data?.hoverBg} />
        </div>

        {/* Mobile-only full-width bottom CTA */}
        <StepProcessBottomCta cta={data?.cta} />
      </div>
    </section>
  );
};

export default StepProcessSection;
