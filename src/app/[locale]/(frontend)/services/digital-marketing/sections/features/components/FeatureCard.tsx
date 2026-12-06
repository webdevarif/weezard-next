"use client";

import React, { useEffect, useRef } from "react";
import { FeatureCardIcon } from "./FeatureCardIcon";
import { gsap, animateCardTilt } from "@/lib/animations/gsap";

export interface FeatureCardData {
  id: string;
  title: string;
  highlightText?: string;
  description: string;
  variant?: "white" | "featured";
  iconPath?: string;
}

interface FeatureCardProps {
  card: FeatureCardData;
}

/**
 * FeatureCard Component
 *
 * Individual feature card (315px x 310px in Figma):
 * - Rounded corners: 12px
 * - White Variant: Clean White card (`bg-white text-[#092856]`), shifts to Royal Blue `#305CD8` on hover
 * - Featured Variant (Figma 65061:4559): Royal Blue `#305CD8` surface with crisp white text
 * - Highlight Text: Purple #903DD1 by default, switches to crisp white on hover/featured
 * - Tactile 3D hover tilt via GSAP `animateCardTilt`
 */
export const FeatureCard: React.FC<FeatureCardProps> = ({ card }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;
    return animateCardTilt(cardRef.current, { maxTilt: 5, scale: 1.015 });
  }, []);

  // Prevent unused gsap import warning while keeping gsap tree-shakeable
  void gsap;

  return (
    <div
      ref={cardRef}
      className="group relative w-[320px] shrink-0 snap-start lg:w-auto flex flex-col justify-between py-[24px] px-[20px] sm:p-7 rounded-[12px] min-h-[273px] lg:min-h-[310px] transition-colors duration-300 cursor-pointer border bg-white text-[#092856] border-[#E7ECF6] shadow-[0px_12px_28px_rgba(37,75,148,0.08)] lg:shadow-[0px_20px_40px_rgba(37,75,148,0.1)] hover:bg-[#305CD8] hover:text-white hover:border-[#305CD8] hover:shadow-[0px_20px_40px_rgba(37,75,148,0.22)]"
    >
      {/* Top: Composable 3D Icon Container */}
      <div className="mb-6">
        <FeatureCardIcon
          iconSrc={card.iconPath}
          variant="white"
        />
      </div>

      {/* Body: Title & Description */}
      <div className="flex flex-col gap-[6px] lg:gap-2 flex-grow">
        <h3 className="font-manrope lg:font-dm-sans font-bold text-[18px] leading-[27px] sm:text-2xl lg:leading-[32px] transition-colors duration-300 text-[#092856] group-hover:text-white">
          {card.title}
        </h3>

        <p className="font-manrope text-[16px] sm:text-lg leading-[27px] transition-colors duration-300 font-normal text-[#495162] group-hover:text-white/95">
          {card.highlightText ? (
            <>
              <span className="font-bold transition-colors duration-300 text-[#903DD1] group-hover:text-white">
                {card.highlightText}{" "}
              </span>
              {card.description}
            </>
          ) : (
            card.description
          )}
        </p>
      </div>
    </div>
  );
};

export default FeatureCard;
