/**
 * PortfolioHeader Component
 * 
 * Renders the introductory header for the Portfolio section, including
 * a case study badge, primary heading, and informative description text
 * with mobile line-clamping and expandable "See More" functionality.
 */

"use client";

import React, { useEffect, useRef } from "react";
import { Badge } from "@/app/[locale]/components/ui/badge";
import { PortfolioHeaderProps } from "../types";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";
import { gsap, animateTextReveal } from "@/lib/animations/gsap";

export const PortfolioHeader: React.FC<PortfolioHeaderProps> = ({
  badgeText = "CASE STUDY",
  title = "Our Portfolio",
  description = "Every project we touch on is built with purpose, precision, and achievable goals. These portfolios highlight the kind of work we stand behind. These reflect our craft, our care, and our commitment to helping brands grow. Take a scroll through the transformations we’ve crafted, and find out what Weezard can do for you.",
}) => {
  const headerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLDivElement>(null);

  // Layer 2: Scroll-triggered blur + slide reveal on portfolio section heading & paragraph
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, { scrollTrigger: true });
      }
      if (descRef.current) {
        animateTextReveal(descRef.current, { scrollTrigger: true, delay: 0.12, y: 20, blur: 5 });
      }
    }, headerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={headerRef} className="portfolio-header">
      {/* Category / Section Badge */}
      <Badge
        variant="outline"
        className="px-4 py-2 text-sm font-medium rounded-full bg-blue-50 text-blue-600 border-blue-200 mb-[10px]"
      >
        {badgeText}
      </Badge>

      {/* Main Section Heading */}
      <h2 ref={titleRef} className="text-[28px] sm:text-4xl font-dm-sans lg:text-title-2 font-bold text-navy leading-tight mb-[16px] sm:mb-[20px]">
        {title}
      </h2>

      {/* Descriptive Paragraph with Mobile Line Clamping & See More */}
      <div ref={descRef} className="max-w-[540px] mb-[32px] lg:mb-[40px]">
        <ExpandableParagraph
          text={description}
          className="text-lg text-[#495162] leading-relaxed"
          variant="blue"
          align="left"
        />
      </div>
    </div>
  );
};
