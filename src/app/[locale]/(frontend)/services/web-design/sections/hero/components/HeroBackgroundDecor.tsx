/**
 * HeroBackgroundDecor Component
 * 
 * Ambient light radial glows and the decorative curved arc swoosh.
 * Conforms 100% to Figma SVG specifications (hero,txt & hero-arc.png):
 * - hero-arc.png is 1021x468 positioned at x=899, y=332 (bottom-right from ~46.8% across to right edge)
 * - Arches under the showcase card mockups
 * - Ambient gradient glows in the top-left and right corners
 */

"use client";

import React from "react";
import Image, { type StaticImageData } from "next/image";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import ArcImg from "../../../assets/hero/hero-arc.png";

export interface HeroBackgroundDecorProps {
  arcImage?: StaticImageData | string;
}

export const HeroBackgroundDecor: React.FC<HeroBackgroundDecorProps> = ({
  arcImage = ArcImg,
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
      {/* Top-left soft ambient light glow (from Figma SVG paint1_linear) */}
      <div className="absolute -top-[18%] -left-[6%] w-[720px] h-[720px] rounded-full bg-gradient-to-br from-[#9ECBFF]/30 via-[#B7A6FF]/15 to-transparent blur-[110px]" />

      {/* Top-right soft ambient lavender-blue glow behind pills & showcase card */}
      <div className="absolute -top-[10%] -right-[4%] w-[680px] h-[680px] rounded-full bg-[radial-gradient(circle,_rgba(134,158,255,0.26)_0%,_rgba(167,139,250,0.14)_45%,_transparent_72%)] blur-[100px]" />

      {/* Decorative Curved Arc from Figma - positioned at right bottom behind right section on desktop only */}
      <div className="hidden lg:block absolute right-0 bottom-0 w-[60vw] min-w-[700px] max-w-[1021px] aspect-[1021/468] opacity-90 pointer-events-none select-none">
        {typeof arcImage === "string" ? (
          <SafeMediaImage
            asset={{ secureUrl: arcImage, altText: "" }}
            alt=""
            fill
            priority
            sizes="(max-width: 1024px) 700px, 1021px"
            className="object-contain object-right-bottom select-none pointer-events-none"
          />
        ) : (
          <Image
            src={arcImage}
            alt=""
            fill
            priority
            sizes="(max-width: 1024px) 700px, 1021px"
            className="object-contain object-right-bottom select-none pointer-events-none"
          />
        )}
      </div>
    </div>
  );
};

export default HeroBackgroundDecor;
