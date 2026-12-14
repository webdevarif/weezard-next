/**
 * RecentProjectsSection Component
 * 
 * Our Recent Web Design Projects Section:
 * - 100% pixel-perfect clone matching Figma SVG & screenshot
 * - Header with centered title and copy
 * - Asymmetric 4-card showcase grid (zero white gaps)
 * - Bottom smooth gradient fade overlay
 */

"use client";

import React, { useEffect, useRef } from "react";
import type { StaticImageData } from "next/image";
import { gsap } from "@/lib/animations/gsap";
import RecentProjectsHeader from "./components/RecentProjectsHeader";
import RecentProjectsGrid from "./components/RecentProjectsGrid";
import RecentProjectsMobileSlider from "./components/RecentProjectsMobileSlider";
import BottomFadeOverlay from "./components/BottomFadeOverlay";

export interface RecentProjectItem {
  id: string;
  title: string;
  category?: string;
  image: StaticImageData | string;
  alt: string;
  href?: string;
}

export interface RecentProjectsSectionProps {
  data?: {
    title?: string;
    description?: string;
    projects?: RecentProjectItem[];
  };
}

export const RecentProjectsSection: React.FC<RecentProjectsSectionProps> = ({
  data,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const showcaseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (showcaseRef.current) {
        gsap.fromTo(
          showcaseRef.current,
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: showcaseRef.current,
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
      className="relative overflow-hidden pt-16 sm:pt-20 lg:pt-24 pb-8 sm:pb-10 lg:pb-12 bg-gradient-to-b from-[#F8FAFD] via-white to-white"
    >
      {/* Background Soft Glow Accents */}
      <div className="absolute top-[10%] left-[5%] w-[550px] h-[550px] rounded-full bg-[radial-gradient(circle,_rgba(220,233,254,0.35)_0%,_transparent_70%)] blur-[90px] -z-10 pointer-events-none" />
      <div className="absolute top-[30%] right-[5%] w-[550px] h-[550px] rounded-full bg-[radial-gradient(circle,_rgba(240,235,255,0.35)_0%,_transparent_70%)] blur-[90px] -z-10 pointer-events-none" />

      {/* Main Content Container (Max width: 1320px in Figma) */}
      <div className="max-w-[1320px] 2xl:max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 xl:px-14 relative z-0">
        {/* Centered Section Header */}
        <RecentProjectsHeader
          title={data?.title}
          description={data?.description}
        />

        <div ref={showcaseRef}>
          {/* Mobile & Tablet Slider (< 1024px) */}
          <RecentProjectsMobileSlider projects={data?.projects} />

          {/* Desktop Asymmetric 4-Card Portfolio Showcase (>= 1024px) */}
          <RecentProjectsGrid projects={data?.projects} />
        </div>
      </div>

      {/* Bottom Gradient Fade Overlay (Transitions cards into the next section) */}
      <BottomFadeOverlay />
    </section>
  );
};

export default RecentProjectsSection;
