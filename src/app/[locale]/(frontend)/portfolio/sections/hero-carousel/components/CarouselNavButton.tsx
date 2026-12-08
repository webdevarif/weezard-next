/**
 * CarouselNavButton Component
 *
 * Circular 56x56px navigation button for the featured portfolio carousel:
 * - "outline" variant: Navy border & arrow (matching Figma left arrow 65025:4583)
 * - "solid" variant: Royal Blue fill & white arrow (matching Figma right arrow 65025:4560)
 */

"use client";

import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { CarouselNavButtonProps } from "../types";

/**
 * Renders an accessible circular arrow button for carousel navigation.
 */
export const CarouselNavButton: React.FC<CarouselNavButtonProps> = ({
  direction,
  variant = "outline",
  onClick,
  ariaLabel,
  className,
}) => {
  const Icon = direction === "prev" ? ArrowLeft : ArrowRight;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={cn(
        "w-11 h-11 sm:w-[56px] sm:h-[56px] rounded-full inline-flex items-center justify-center cursor-pointer transition-all duration-300 ease-out active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2",
        variant === "solid"
          ? "bg-blue border border-solid border-blue text-white shadow-[0_8px_24px_rgba(48,92,216,0.3)] hover:bg-[#092856] hover:border-[#092856] hover:shadow-[0_8px_24px_rgba(9,40,86,0.28)] hover:scale-105"
          : "bg-transparent border border-solid border-navy text-navy hover:bg-[#092856] hover:border-[#092856] hover:text-white hover:shadow-[0_8px_24px_rgba(9,40,86,0.28)] hover:scale-105",
        className
      )}
    >
      <Icon className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.5]" />
    </button>
  );
};
