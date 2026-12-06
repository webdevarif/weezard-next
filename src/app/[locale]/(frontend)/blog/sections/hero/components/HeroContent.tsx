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

export const HeroContent: React.FC = () => {
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="space-y-3.5 sm:space-y-5 text-center max-w-[760px] mx-auto"
    >
      {/* 
        Responsive heading:
        On mobile, capped with max-w-[340px] so "Our most recent" and "blog" break into two balanced lines matching Figma.
      */}
      <h1 className="text-[48px] leading-[54px] sm:text-[56px] lg:text-[72px] lg:leading-[85px] font-bold font-dm-sans text-white -tracking-[0.02em] max-w-[340px] sm:max-w-none mx-auto">
        Our most recent blog
      </h1>
      <p className="text-white text-[16px] leading-[27px] lg:text-[24px] lg:leading-[36px] font-manrope max-w-[680px] mx-auto">
        Weezard empowers small businesses to thrive online by boosting their digital presence. Whether starting a new project or upgrading, we ensure your website and marketing strategies align perfectly.
      </p>
    </motion.div>
  );
};

export default HeroContent;

