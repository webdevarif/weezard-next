"use client";

import React, { useEffect, useRef } from "react";
import { Link } from "@/lib/i18n/routing";
import { ExternalArrowIcon } from "./CaseStudyIcons";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";
import { gsap, animateTextReveal, animateMagnetic } from "@/lib/animations/gsap";

/**
 * CaseStudyHeader Component
 * 
 * Header for the Case Study section:
 * - Headline: "Real Results That Created Impact"
 * - Subtitle copy (with 3-line clamping & See More toggle on mobile)
 * - Pill CTA button:
 *   - font-family: DM Sans
 *   - font-size: 16px
 *   - border: 1.5px solid #092856
 *   - hover: solid fill #092856 with white text
 */

export interface CaseStudyHeaderProps {
  title?: string;
  subtitle?: string;
  cta?: { label: string; href: string };
}

export const CaseStudyHeader: React.FC<CaseStudyHeaderProps> = ({
  title = "Real Results That Created Impact",
  subtitle = "Our work speaks through results. We've helped businesses improve traffic, generate more leads, and build trust online, all through a well-designed, performance-focused website",
  cta = { label: "Read More Case Studies", href: "/portfolio" },
}) => {
  const headerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descDesktopRef = useRef<HTMLParagraphElement>(null);
  const descMobileRef = useRef<HTMLDivElement>(null);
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
      if (descDesktopRef.current) {
        animateTextReveal(descDesktopRef.current, {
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
    <div ref={headerRef} className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-[24px] lg:mb-16">
      {/* Title & Subtitle */}
      <div className="max-w-[680px]">
        <h2
          ref={titleRef}
          className="text-[#092856] font-dm-sans font-bold text-[32px] leading-[45px] md:text-4xl lg:text-[42px] lg:leading-[52px] tracking-tight"
        >
          {title}
        </h2>

        {/* Desktop Subtitle */}
        <p
          ref={descDesktopRef}
          className="hidden md:block mt-3 text-[#495162] font-dm-sans text-sm md:text-base lg:text-[16px] leading-relaxed max-w-[580px]"
        >
          {subtitle}
        </p>

        {/* Mobile Subtitle with 3-line clamp and See More */}
        <div ref={descMobileRef} className="block md:hidden mt-3 max-w-[580px]">
          <ExpandableParagraph
            text={subtitle}
            lines={3}
            variant="blue"
            className="text-sm leading-relaxed"
          />
        </div>
      </div>

      {/* Desktop CTA Button with explicit 1.5px border, font-dm-sans, text-[16px] */}
      <div className="hidden lg:block flex-shrink-0">
        <Link
          ref={ctaRef}
          href={cta.href}
          className="inline-flex items-center justify-center gap-2.5 h-[50px] sm:h-[56px] px-6 sm:px-8 rounded-full text-[#092856] font-dm-sans font-bold text-[15px] sm:text-[16px] transition-all duration-300 hover:bg-[#092856] hover:text-white group flex-shrink-0"
          style={{ border: "1.5px solid #092856" }}
        >
          <span>{cta.label}</span>
          <ExternalArrowIcon className="w-3.5 h-3.5 flex-shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </div>
  );
};
