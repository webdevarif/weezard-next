/**
 * HeroHeadline Component
 * 
 * Main heading conforming 100% to Figma tokens (hero,txt):
 * - "All-In-One " (color: #092856)
 * - "Web" (color: #305CD8)
 * - "Design Packages " (color: #305CD8)
 * - "for" (color: #092856)
 * - "Small Businesses" (color: #092856)
 */

"use client";

import React from "react";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/animations/framer";

export interface HeroHeadlineProps {
  title?: string;
  highlightedTitle?: string;
}

/**
 * Renders the headline with royal blue (#305CD8) highlights on the configured
 * `highlightedTitle` substring (defaulting to "Web Design Packages").
 */
function renderHeadlineContent(title?: string, highlightedTitle?: string) {
  const defaultMarkup = (
    <>
      All-In-One{" "}
      <span className="text-[#305CD8]">Web</span>
      <br className="hidden sm:inline" />{" "}
      <span className="text-[#305CD8]">Design Packages</span>{" "}
      for{" "}
      <br className="hidden sm:inline" />
      Small Businesses
    </>
  );

  if (!title) return defaultMarkup;

  const normalized = title.trim();
  const highlightTarget = (highlightedTitle?.trim() || "Web Design Packages");

  if (
    normalized === "All-In-One Web Design Packages for Small Businesses" &&
    highlightTarget === "Web Design Packages"
  ) {
    return defaultMarkup;
  }

  if (!highlightTarget) return title;

  const matchIndex = normalized.indexOf(highlightTarget);
  if (matchIndex === -1) return title;

  const before = normalized.slice(0, matchIndex);
  const after = normalized.slice(matchIndex + highlightTarget.length);

  return (
    <>
      {before}
      <span className="text-[#305CD8]">{highlightTarget}</span>
      {after}
    </>
  );
}

export const HeroHeadline: React.FC<HeroHeadlineProps> = ({
  title,
  highlightedTitle,
}) => {
  return (
    <motion.h1
      variants={fadeInUp}
      className="text-[48px] sm:text-[44px] md:text-[50px] lg:text-[54px] xl:text-[58px] font-bold font-dm-sans leading-[54px] sm:leading-[1.12] -tracking-[0.025em] text-[#092856]"
    >
      {renderHeadlineContent(title, highlightedTitle)}
    </motion.h1>
  );
};

export default HeroHeadline;
