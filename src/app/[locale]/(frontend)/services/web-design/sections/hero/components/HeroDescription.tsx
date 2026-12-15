/**
 * HeroDescription Component
 * 
 * Supporting value proposition paragraph matching exact Figma color tokens (hero,txt):
 * - Text color: #495162
 * - Max width: ~490px
 */

"use client";

import React from "react";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/animations/framer";

export interface HeroDescriptionProps {
  description?: string;
}

export const HeroDescription: React.FC<HeroDescriptionProps> = ({
  description = "Weezard offers affordable web design packages for small businesses in the UK and worldwide. Our beautifully crafted and user-friendly websites are meticulously designed to convert visitors into customers.",
}) => {
  return (
    <motion.p
      variants={fadeInUp}
      className="font-manrope text-[#495162] text-[16px] lg:text-[17px] leading-[27px] lg:leading-[1.62] font-normal max-w-[490px]"
    >
      {description}
    </motion.p>
  );
};

export default HeroDescription;
