/**
 * Hero Section Container for Services Page
 * 
 * Orchestrates HeroContent and HeroGraphic components in a responsive
 * 2-column grid layout on desktop, and a clean vertical stacked layout on mobile.
 * 
 * Figma Desktop Alignment:
 * - Base canvas background: linear-gradient(180deg, #FFFFFF 0%, #F6F8FA 100%)
 * - Top-left ambient glow: radial/linear violet-cyan halo
 * - Right backdrop: translucent angled rounded card (rotated ~21.13°)
 */

"use client";

import React from "react";
import { motion } from "framer-motion";
import { staggerContainer } from "@/lib/animations/framer";
import { HeroContent } from "./components/HeroContent";
import { HeroGraphic } from "./components/HeroGraphic";

export interface ServicesHeroSectionProps {
  badge?: string;
  title?: string;
  subtitle?: string;
  heroImage?: { src: string; alt?: string };
  floatingIcons?: { src: string; alt?: string }[];
}

export const HeroSection: React.FC<ServicesHeroSectionProps> = ({
  badge,
  title,
  subtitle,
  heroImage,
  floatingIcons,
}) => {
  return (
    <motion.section
      className="relative z-0 overflow-hidden pt-[40px] pb-[50px] sm:pt-[65px] sm:pb-[75px] lg:pt-[79px] lg:pb-0 lg:min-h-[800px] lg:flex lg:items-end bg-[linear-gradient(180deg,_#FFFFFF_0%,_#F5F7FA_100%)]"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      {/* Mobile top ambient background horizontal bar glow */}
      <div className="lg:hidden absolute w-[90vw] md:w-[80vw] h-[25px] sm:h-[35px] -top-2 start-1/2 -translate-x-1/2 rounded-[50%] bg-[linear-gradient(272.91deg,#C7B0FE_17.7%,#305CD8_88.86%)] blur-[35px] sm:blur-[55px] -z-[1] pointer-events-none" />

      {/* Full-bleed Figma 68297:36793 gradient washes (top-left violet/sky, top-right blue, bottom-left soft tint) */}
      <div
        className="hidden lg:block absolute inset-0 bg-[linear-gradient(315deg,_rgba(149,120,254,0)_45%,_rgba(149,120,254,0.20)_74%,_rgba(120,189,246,0.42)_100%)] pointer-events-none -z-[2]"
        aria-hidden="true"
      />
      <div
        className="hidden lg:block absolute inset-0 bg-[linear-gradient(45deg,_rgba(0,104,255,0)_62%,_rgba(0,104,255,0.22)_100%)] pointer-events-none -z-[2]"
        aria-hidden="true"
      />
      <div
        className="hidden lg:block absolute inset-0 bg-[linear-gradient(200deg,_rgba(0,104,255,0)_55%,_rgba(0,104,255,0.06)_100%)] pointer-events-none -z-[2]"
        aria-hidden="true"
      />

      {/* Mobile soft top-left glow */}
      <div
        className="lg:hidden absolute -top-[100px] -left-[80px] w-[320px] sm:w-[450px] h-[320px] sm:h-[450px] rounded-full bg-gradient-to-br from-[#9578FE]/20 via-[#78BDF6]/15 to-transparent blur-[60px] sm:blur-[85px] pointer-events-none -z-[1]"
        aria-hidden="true"
      />

      {/* Angled backdrop card on the right matching Figma 68297:36796 (behind man's shoulder/neck) */}
      <div
        className="hidden lg:block absolute left-[55%] top-[445px] w-[1330px] h-[1227px] rounded-[141px] rotate-[21.13deg] bg-[linear-gradient(135deg,_#305CD8_0%,_#903DD1_100%)] opacity-[0.07] pointer-events-none -z-[1]"
        aria-hidden="true"
      />

      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 min-[1360px]:px-0">
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-y-[32px] sm:gap-y-[40px] lg:gap-x-[36px]">
          {/* Left Column: Heading, Subtitle, Button (expanded width for crisp 2-line title) */}
          <div className="w-full lg:w-[560px] min-[1220px]:w-[650px] shrink-0 lg:self-center lg:pb-[73px]">
            <HeroContent badge={badge} title={title} subtitle={subtitle} />
          </div>

          {/* Right Column: Hero Graphic (649px wide, flush to bottom of 800px hero matching Figma 68297:36896) */}
          <div className="w-full lg:w-[520px] min-[1220px]:w-[649px] shrink-0 lg:self-end">
            <HeroGraphic heroImage={heroImage} floatingIcons={floatingIcons} />
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default HeroSection;

