"use client";

import React, { useEffect, useRef } from "react";
import { Link } from "@/lib/i18n/routing";
import { ExternalArrowIcon } from "./TestimonialIcons";
import { gsap, animateTextReveal, animateMagnetic } from "@/lib/animations/gsap";

/**
 * TestimonialsHeader Component
 * 
 * Section header:
 * - Title: "Listen Directly from Our Past Clients"
 * - Pill CTA: "See More Reviews ↗" with 1.5px solid #092856 border & DM Sans 16px font
 * - On mobile (< lg), the CTA is hidden here and placed as a full-width button at the bottom of the section
 */

export interface TestimonialsHeaderProps {
  title?: string;
  cta?: { label: string; href: string };
}

export const TestimonialsHeader: React.FC<TestimonialsHeaderProps> = ({
  title,
  cta = { label: "See More Reviews", href: "/reviews" },
}) => {
  const headerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const cleanups: Array<() => void> = [];
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, {
          scrollTrigger: true,
          y: 28,
          blur: 6,
        });
      }
      if (ctaRef.current) {
        cleanups.push(animateMagnetic(ctaRef.current, 0.22));
      }
    }, headerRef);

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  return (
    <div ref={headerRef} className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-12 lg:mb-16">
      {/* Title */}
      <div className="max-w-[620px]">
        <h2
          ref={titleRef}
          className="text-[#092856] font-dm-sans font-bold text-3xl sm:text-4xl lg:text-[42px] leading-tight lg:leading-[52px] tracking-tight"
        >
          {title ? (
            title
          ) : (
            <>
              Listen Directly from
              <br className="hidden sm:inline" /> Our Past Clients
            </>
          )}
        </h2>
      </div>

      {/* "See More Reviews ↗" CTA Button (Desktop only, mobile renders full-width at bottom) */}
      <div className="hidden lg:block flex-shrink-0">
        <Link
          ref={ctaRef}
          href={cta.href}
          className="inline-flex items-center justify-center gap-2.5 h-[56px] px-8 rounded-full text-[#092856] font-dm-sans font-bold text-[16px] transition-all duration-300 hover:bg-[#092856] hover:text-white group flex-shrink-0"
          style={{ border: "1.5px solid #092856" }}
        >
          <span>{cta.label}</span>
          <ExternalArrowIcon className="w-3.5 h-3.5 flex-shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </div>
  );
};

export default TestimonialsHeader;

