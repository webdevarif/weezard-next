"use client";

import React, { useEffect, useRef } from "react";
import type { StaticImageData } from "next/image";
import { gsap } from "@/lib/animations/gsap";
import { ComparisonRowData } from "./data";
import { ComparisonTableHeader } from "./components/ComparisonTableHeader";
import { ComparisonTableDesktop } from "./components/ComparisonTableDesktop";
import { ComparisonTableMobile } from "./components/ComparisonTableMobile";

export interface ComparisonTableSectionProps {
  header?: {
    title?: string;
    subtitle?: string;
  };
  rows?: ComparisonRowData[];
  logo?: StaticImageData | string;
}

/**
 * ComparisonTableSection Component
 * 
 * Reusable & Dynamic Comparison Matrix:
 * - Desktop 4-column matrix
 * - Mobile responsive 4-card sequence
 * - Supports custom header and rows while maintaining 100% Figma fidelity
 */
export const ComparisonTableSection: React.FC<ComparisonTableSectionProps> = ({
  header,
  rows,
  logo,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const tableWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (tableWrapRef.current) {
        gsap.fromTo(
          tableWrapRef.current,
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: tableWrapRef.current,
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
      className="relative py-16 md:py-24 lg:py-28 overflow-hidden bg-[#FBFDFF]"
    >
      {/* Background Ambient Glows matching Figma 65285:7790 */}
      <div
        className="absolute top-1/4 -left-48 w-96 h-96 rounded-full bg-[#305CD8]/20 blur-[200px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute top-1/3 -right-48 w-96 h-96 rounded-full bg-[#86DDF1]/30 blur-[200px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-10 left-1/3 w-[500px] h-64 rounded-full bg-[#EAD53F]/25 blur-[200px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 container mx-auto px-4 max-w-[1400px]">
        {/* Section Heading & Subtitle */}
        <ComparisonTableHeader
          title={header?.title}
          subtitle={header?.subtitle}
        />

        <div ref={tableWrapRef}>
          {/* Desktop 4-Column Table */}
          <ComparisonTableDesktop rows={rows} logo={logo} />

          {/* Mobile Segmented Cards */}
          <ComparisonTableMobile rows={rows} logo={logo} />
        </div>
      </div>
    </section>
  );
};

export default ComparisonTableSection;
