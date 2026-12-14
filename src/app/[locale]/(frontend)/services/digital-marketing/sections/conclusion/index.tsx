"use client";

import React, { useEffect, useRef } from "react";
import { Link } from "@/lib/i18n/routing";
import { gsap, animateTextReveal } from "@/lib/animations/gsap";

interface DigitalMarketingConclusionProps {
  data: {
    title?: string;
    text?: string;
    description?: string;
    cta?: {
      label: string;
      href: string;
    };
  };
}

/**
 * DigitalMarketingConclusion Component
 *
 * Matches Figma Frame 64939:5143 ("Frame 1686557980"):
 * - Top dashed divider Vector 53 (`1.5px dashed #BEC8E5`)
 * - White summary card (`rounded-[16px]`, padding `50px` desktop) with bottom dual-tone gradient border (`#305CD8` -> `#903DD1`)
 * - DM Sans 24px / 32px regular body copy in `#495162`
 * - Layer 2 GSAP `animateTextReveal` on scroll
 */
export const DigitalMarketingConclusion: React.FC<DigitalMarketingConclusionProps> = ({
  data,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (textRef.current) {
        animateTextReveal(textRef.current, {
          duration: 0.85,
          y: 24,
          blur: 6,
          scrollTrigger: true,
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const bodyText = data?.text || data?.description;
  if (!bodyText) return null;

  return (
    <section
      ref={sectionRef}
      className="relative w-full pb-16 sm:pb-20 lg:pb-[120px] bg-white overflow-hidden"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1320px] flex flex-col gap-[30px]">
        {/* Top Dashed Divider (Figma Vector 53) */}
        <div
          className="w-full border-t-[1.5px] border-dashed border-[#BEC8E5]"
          aria-hidden="true"
        />

        {/* Conclusion Card (Figma Frame 1686557869) */}
        <div className="relative rounded-[16px] bg-white px-6 pb-8 pt-6 sm:px-10 sm:pb-10 sm:pt-8 lg:px-[50px] lg:pb-[50px] lg:pt-[30px] shadow-[0_4px_24px_rgba(9,40,86,0.04)] border border-[#EEF2F9] overflow-hidden space-y-4">
          {data.title && (
            <h3 className="font-dm-sans font-bold text-2xl sm:text-[28px] text-[#092856]">
              {data.title}
            </h3>
          )}
          <p
            ref={textRef}
            className="font-dm-sans font-normal text-base sm:text-xl lg:text-[24px] leading-relaxed lg:leading-[32px] text-[#495162]"
          >
            {bodyText}
          </p>
          {data.cta && (
            <div className="pt-2">
              <Link
                href={data.cta.href}
                className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#305CD8] hover:bg-[#2348B8] text-white font-dm-sans font-semibold text-sm sm:text-base transition-colors"
              >
                {data.cta.label}
              </Link>
            </div>
          )}

          {/* Bottom Gradient Accent Border (Figma Frame 1686557869 stroke) */}
          <div
            className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#305CD8] to-[#903DD1]"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
};

export default DigitalMarketingConclusion;
