/**
 * HeroCardMockup Component
 * 
 * Renders the layered 3D website design showcase:
 * 1. Main Headphone landing page card mockup (image-2.png) with Figma gradient border
 * 2. Secondary eCommerce tilted website mockup peeking from behind (image.png)
 */

"use client";

import React from "react";
import Image, { type StaticImageData } from "next/image";
import { motion } from "framer-motion";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import MainCardImg from "../../../assets/hero/image-2.png";
import SideMockupImg from "../../../assets/hero/image.png";
import HeroAwardsBadge from "./HeroAwardsBadge";

export interface HeroCardMockupProps {
  heroImage?: StaticImageData | string;
  heroImageAlt?: string;
  secondaryImage?: StaticImageData | string;
  secondaryImageAlt?: string;
  badges?: Array<{ src: StaticImageData | string; alt?: string }>;
}

export const HeroCardMockup: React.FC<HeroCardMockupProps> = ({
  heroImage,
  heroImageAlt = "All-In-One Web Design Packages Showcase",
  secondaryImage,
  secondaryImageAlt = "E-commerce web design showcase",
  badges,
}) => {
  // Use the straight Headphones showcase card (image-2.png) as the primary front card
  // unless a custom non-seed image is provided; the seeded image.png is the tilted side mockup.
  const isSeededSideImage =
    typeof heroImage === "string" &&
    heroImage.includes("/hero/image.png") &&
    !heroImage.includes("image-2");
  const resolvedFrontImage =
    !heroImage || isSeededSideImage ? MainCardImg : heroImage;
  const resolvedBackImage = secondaryImage || SideMockupImg;

  return (
    <div className="relative w-full mx-auto select-none">
      {/* Secondary Tilted Mockup (Behind main card, desktop only) */}
      <motion.div
        initial={{ opacity: 0, x: 25 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.25 }}
        className="hidden lg:block absolute -right-[18%] sm:-right-[22%] lg:-right-[25%] top-[8%] sm:top-[10%] lg:top-[11%] w-[58%] sm:w-[64%] lg:w-[66%] z-0 select-none pointer-events-none drop-shadow-[0_15px_35px_rgba(20,35,70,0.14)]"
      >
        {typeof resolvedBackImage === "string" ? (
          <SafeMediaImage
            asset={{ secureUrl: resolvedBackImage, altText: secondaryImageAlt }}
            alt={secondaryImageAlt}
            width={420}
            height={360}
            priority
            className="w-full h-auto select-none pointer-events-none"
          />
        ) : (
          <Image
            src={resolvedBackImage}
            alt={secondaryImageAlt}
            priority
            className="w-full h-auto select-none pointer-events-none"
          />
        )}
      </motion.div>

      {/* Main Showcase Card (Headphones design mockup with subtle border & soft shadow) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full select-none"
      >
        {/* 10+ Award Recognition Badge placed BEHIND the main card, centered, tucked under bottom border */}
        <HeroAwardsBadge badges={badges} />

        {/* Main Card Image (z-10 in front of the badge top edge; image-2.png already includes its own border & shadow with transparent padding) */}
        {typeof resolvedFrontImage === "string" ? (
          resolvedFrontImage.includes("image-2") ? (
            <SafeMediaImage
              asset={{ secureUrl: resolvedFrontImage, altText: heroImageAlt }}
              alt={heroImageAlt}
              width={620}
              height={480}
              priority
              className="relative z-10 w-full h-auto select-none pointer-events-none"
            />
          ) : (
            <div className="relative z-10 overflow-hidden rounded-[14px] sm:rounded-[18px] border border-[#C7D6FF]/85 bg-white shadow-[0_20px_50px_rgba(37,75,148,0.12)]">
              <SafeMediaImage
                asset={{ secureUrl: resolvedFrontImage, altText: heroImageAlt }}
                alt={heroImageAlt}
                width={620}
                height={480}
                priority
                className="w-full h-auto select-none pointer-events-none"
              />
            </div>
          )
        ) : (
          <Image
            src={resolvedFrontImage}
            alt={heroImageAlt}
            priority
            className="relative z-10 w-full h-auto select-none pointer-events-none"
          />
        )}
      </motion.div>
    </div>
  );
};

export default HeroCardMockup;
