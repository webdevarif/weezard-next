/**
 * WhyChooseUsHeader Component
 * 
 * Section headline and explanatory narrative.
 * Conforms 100% to Figma typography and palette.
 */

"use client";

import React from "react";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/animations/framer";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";

export interface WhyChooseUsHeaderProps {
  title?: string;
  description?: string;
}

export const WhyChooseUsHeader: React.FC<WhyChooseUsHeaderProps> = ({
  title = "Why Choose Our Web Design Packages?",
  description = "Your website is often the first impression your business makes. We specialize in creating websites that not only look great but also work perfectly. From design to launch, our team ensures your site is fast, responsive, secure, and designed to help your business grow online.",
}) => {
  return (
    <div className="space-y-3.5 mb-6 sm:mb-7">
      <motion.h2
        variants={fadeInUp}
        className="text-[32px] sm:text-[38px] lg:text-[42px] font-bold font-dm-sans text-[#092856] leading-[1.18] -tracking-[0.02em]"
      >
        {title}
      </motion.h2>

      <motion.div variants={fadeInUp}>
        <ExpandableParagraph
          text={description}
          lines={3}
          variant="blue"
          align="left"
          className="text-[#495162] text-[15px] sm:text-[15.5px] lg:text-[16px] leading-[1.65] max-w-[620px]"
        />
      </motion.div>
    </div>
  );
};

export default WhyChooseUsHeader;

