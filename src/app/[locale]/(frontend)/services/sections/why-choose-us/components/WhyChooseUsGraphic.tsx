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

export interface WhyChooseUsGraphicProps {
  bannerImage?: { src: string; alt?: string };
}

export const WhyChooseUsGraphic: React.FC<WhyChooseUsGraphicProps> = ({
  bannerImage,
}) => {
  return (
    <motion.div
      variants={fadeInUp}
      className="relative w-full max-w-[620px] mx-auto lg:mx-0"
    >
      <ChooseUsVisual bannerImage={bannerImage} />
    </motion.div>
  );
};

export default WhyChooseUsGraphic;

