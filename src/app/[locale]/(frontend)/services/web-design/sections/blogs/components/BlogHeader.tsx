"use client";

import React, { useEffect, useRef } from "react";
import { BLOG_HEADER } from "../data";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";
import { gsap, animateTextReveal } from "@/lib/animations/gsap";

/**
 * BlogHeader Component
 * 
 * Header for the Web Design Blog / Resources section:
 * - Headline: "Dive into Our Resources for Greater Insights"
 * - Subtitle / Context paragraph (with 3-line clamp and See More toggle on mobile)
 */
export interface BlogHeaderProps {
  title?: string;
  description?: string;
}

export const BlogHeader: React.FC<BlogHeaderProps> = ({
  title = BLOG_HEADER.title,
  description = BLOG_HEADER.description,
}) => {
  const headerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descDesktopRef = useRef<HTMLParagraphElement>(null);
  const descMobileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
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
    }, headerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={headerRef} className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-12 mb-8 sm:mb-12 lg:mb-16">
      {/* Left Headline */}
      <div className="max-w-[540px]">
        <h2
          ref={titleRef}
          className="text-[#092856] font-dm-sans font-bold text-3xl md:text-4xl lg:text-[42px] leading-tight lg:leading-[52px] tracking-tight"
        >
          {title}
        </h2>
      </div>

      {/* Right Description Paragraph */}
      <div className="max-w-[580px]">
        {/* Desktop View */}
        <p
          ref={descDesktopRef}
          className="hidden md:block text-[#495162] font-dm-sans text-sm sm:text-base lg:text-[16px] leading-relaxed"
        >
          {description}
        </p>

        {/* Mobile View with 3-line clamp */}
        <div ref={descMobileRef} className="block md:hidden">
          <ExpandableParagraph
            text={description}
            lines={3}
            variant="blue"
            className="text-sm leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
};

export default BlogHeader;

