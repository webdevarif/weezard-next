/**
 * HeroContent Component
 * 
 * Composes the left-hand hero column:
 * - Trust & Rating Badge
 * - Primary Headline
 * - Value Proposition Paragraph
 * - Action CTA Button
 */

"use client";

import React from "react";
import { motion } from "framer-motion";
import { staggerContainer } from "@/lib/animations/framer";
import HeroTrustBadge from "./HeroTrustBadge";
import HeroHeadline from "./HeroHeadline";
import HeroDescription from "./HeroDescription";
import HeroCtaButton from "./HeroCtaButton";

export interface HeroContentProps {
  badge?: string;
  title?: string;
  highlightedTitle?: string;
  subtitle?: string;
  cta?: { label: string; href: string };
}

export const HeroContent: React.FC<HeroContentProps> = ({
  badge,
  title,
  highlightedTitle,
  subtitle,
  cta,
}) => {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="flex flex-col items-center text-center lg:items-start lg:text-start space-y-4 sm:space-y-6 max-w-[600px] mx-auto lg:mx-0 z-10"
    >
      {/* 5-Star Rating & Trust */}
      <HeroTrustBadge label={badge} />

      {/* Main Headline */}
      <HeroHeadline title={title} highlightedTitle={highlightedTitle} />

      {/* Supporting Copy */}
      <HeroDescription description={subtitle} />

      {/* Primary CTA */}
      <HeroCtaButton cta={cta} />
    </motion.div>
  );
};

export default HeroContent;
