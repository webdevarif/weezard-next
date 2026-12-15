/**
 * HeroContent Component for Blog Page
 * Renders the primary header copy:
 * - Headline: "Our most recent blog"
 * - Subtitle: Company mission and digital strategy overview
 */

"use client";

import React from "react";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/animations/framer";

export interface BlogHeroContentProps {
  badge?: string;
  title?: string;
  subtitle?: string;
}

export const HeroContent: React.FC<BlogHeroContentProps> = ({
  badge,
  title = "Our most recent blog",
  subtitle = "Weezard empowers small businesses to thrive online by boosting their digital presence. Whether starting a new project or upgrading, we ensure your website and marketing strategies align perfectly.",
}) => {
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="space-y-3.5 sm:space-y-5 text-center max-w-[760px] mx-auto"
    >
      {badge && (
        <span className="inline-flex rounded-full bg-white/15 px-4 py-1.5 font-dm-sans text-[13px] font-semibold uppercase tracking-wide text-white">
          {badge}
        </span>
      )}
      {/* 
        Responsive heading:
        On mobile, capped with max-w-[340px] so "Our most recent" and "blog" break into two balanced lines matching Figma.
      */}
      <h1 className="text-[48px] leading-[54px] sm:text-[56px] lg:text-[72px] lg:leading-[85px] font-bold font-dm-sans text-white -tracking-[0.02em] max-w-[340px] sm:max-w-none mx-auto">
        {title}
      </h1>
      <p className="text-white text-[16px] leading-[27px] lg:text-[24px] lg:leading-[36px] font-manrope max-w-[680px] mx-auto">
        {subtitle}
      </p>
    </motion.div>
  );
};

export default HeroContent;

