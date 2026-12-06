/**
 * WhyChooseUsGraphic Component for Service Page
 *
 * Displays the collage banner featuring the team collaboration image,
 * the bullseye target photo, and the continuously rotating 8-pointed star accent.
 */

"use client";

import React from "react";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/animations/framer";
import { ChooseUsVisual } from "@/app/[locale]/(frontend)/about-us/sections/why-choose-us/components/ChooseUsVisual";

export const WhyChooseUsGraphic: React.FC = () => {
  return (
    <motion.div
      variants={fadeInUp}
      className="relative w-full max-w-[620px] mx-auto lg:mx-0"
    >
      <ChooseUsVisual />
    </motion.div>
  );
};

export default WhyChooseUsGraphic;

