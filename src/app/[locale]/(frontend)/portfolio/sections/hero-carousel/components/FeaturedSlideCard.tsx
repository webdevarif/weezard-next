/**
 * FeaturedSlideCard Component
 *
 * Renders the full-width 1320x783 featured portfolio showcase slide with:
 * - Rounded-[16px] image container and bottom Royal Blue gradient overlay
 * - Frosted glass metadata badge (category, author, info icon) matching Figma 65025:4545
 * - Bold white project headline matching Figma 65025:4546 / 65047:4327
 * - Localized <Link> routing to /portfolio/[slug]
 */

"use client";

import React from "react";
import Image from "next/image";
import { AlertCircle } from "lucide-react";
import { Link } from "@/lib/i18n/routing";
import { FeaturedSlideCardProps } from "../types";
import SafeMediaImage from "@/components/media/SafeMediaImage";

/**
 * Displays a single featured portfolio showcase card inside the hero carousel.
 */
export const FeaturedSlideCard: React.FC<FeaturedSlideCardProps> = ({
  slide,
}) => {
  const imageString =
    typeof slide.image === "string" ? slide.image.trim() : null;

  return (
    <Link
      href={`/portfolio/${slide.slug}`}
      className="group relative block w-full h-[440px] sm:h-[480px] md:h-[580px] lg:h-[680px] xl:h-[783px] rounded-[16px] overflow-hidden bg-navy shadow-[0_20px_60px_rgba(9,40,86,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-4"
    >
      {/* Featured Showcase Image or Navy Placeholder */}
      {imageString ? (
        <SafeMediaImage
          asset={{ secureUrl: imageString, altText: slide.title }}
          alt={slide.title}
          fill
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1400px) 92vw, 1320px"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.025]"
        />
      ) : slide.image && typeof slide.image !== "string" ? (
        <Image
          src={slide.image}
          alt={slide.title}
          fill
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1400px) 92vw, 1320px"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.025]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(60%_70%_at_20%_20%,rgba(48,92,216,0.45)_0%,transparent_65%),radial-gradient(50%_60%_at_80%_25%,rgba(144,61,209,0.35)_0%,transparent_70%),linear-gradient(135deg,#092856_0%,#113775_60%,#092856_100%)]"
        />
      )}

      {/* Bottom Blue Gradient Overlay matching Figma 65023:4132 */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(48,92,216,0)_45%,rgba(48,92,216,0.92)_100%)] transition-opacity duration-300"
      />

      {/* Bottom-Left Frosted Metadata Badge & Project Title */}
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-[50px] flex flex-col items-start gap-3 sm:gap-5 lg:gap-6 z-10">
        {/* Frosted Glass Info Pill (Figma 65025:4545) */}
        <div className="inline-flex items-start gap-4 sm:gap-6 rounded-[12px] bg-black/40 backdrop-blur-[32px] px-4 py-3 sm:px-6 sm:py-5 border border-white/10 transition-colors duration-300 group-hover:bg-black/50">
          <div className="flex flex-col">
            <span className="font-dm-sans font-bold text-[16px] sm:text-[20px] lg:text-[24px] leading-[1.33] text-white">
              {slide.category}
            </span>
            <span className="font-manrope font-normal text-[13px] sm:text-[16px] lg:text-[18px] leading-[1.5] text-white/90">
              {slide.author}
            </span>
          </div>
          <AlertCircle
            aria-hidden="true"
            className="w-5 h-5 sm:w-6 sm:h-6 text-white/95 shrink-0 mt-0.5"
          />
        </div>

        {/* Project Headline (Figma 65025:4546) */}
        <h2 className="font-dm-sans font-bold text-[24px] sm:text-[32px] lg:text-[42px] xl:text-[45px] leading-[1.2] text-white max-w-[920px] drop-shadow-sm">
          {slide.title}
        </h2>
      </div>
    </Link>
  );
};
