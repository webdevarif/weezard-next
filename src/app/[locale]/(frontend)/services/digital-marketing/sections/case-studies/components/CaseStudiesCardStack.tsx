"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { animateCardTilt } from "@/lib/animations/gsap";

interface CaseStudiesCardStackProps {
  imageSrc: string;
  activeBorderColor?: string;
}

/**
 * CaseStudiesCardStack Component
 *
 * Strict Figma Pixel-Perfect 3-Layer Card Stack (Frame 1686558382):
 * - Layer 3 (Bottom Purple - Rectangle 9012): 719x430, purple gradient
 * - Layer 2 (Middle Blue - Rectangle 9011): 703x450, blue gradient
 * - Layer 1 (Top Photo Card - Rectangle 9010): 686x470, dynamic active border
 * - Tactile 3D hover tilt via GSAP `animateCardTilt`
 */
export const CaseStudiesCardStack: React.FC<CaseStudiesCardStackProps> = ({
  imageSrc,
  activeBorderColor = "#EE3838",
}) => {
  const stackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!stackRef.current) return;
    return animateCardTilt(stackRef.current, { maxTilt: 3.5, scale: 1.01 });
  }, []);

  return (
    <div
      ref={stackRef}
      className="relative w-full lg:w-[719px] h-[320px] sm:h-[440px] lg:h-[510px] flex-shrink-0 cursor-pointer"
    >
      {/* Layer 3: Bottom Purple Gradient Card (Rectangle 9012) */}
      <div
        style={{
          background:
            "linear-gradient(117.05deg, #DBB0FE 10.45%, #903DD1 77.87%, #4A1F6B 132.39%)",
        }}
        className="absolute left-0 top-[36px] sm:top-[60px] lg:top-[80px] w-[95%] lg:w-[719px] h-[270px] sm:h-[370px] lg:h-[430px] rounded-[16px]"
        aria-hidden="true"
      />

      {/* Layer 2: Middle Royal Blue Gradient Card (Rectangle 9011) */}
      <div
        style={{
          background:
            "linear-gradient(116.55deg, #AAC1FF 0%, #305CD8 13.77%, #193172 149.21%)",
        }}
        className="absolute left-[10px] sm:left-[16px] top-[18px] sm:top-[30px] lg:top-[40px] w-[95%] lg:w-[703px] h-[280px] sm:h-[385px] lg:h-[450px] rounded-[16px] shadow-[0px_20px_60px_rgba(37,75,148,0.13)]"
        aria-hidden="true"
      />

      {/* Layer 1: Top Hero Image Card (Rectangle 9010) */}
      <div
        style={{ borderColor: activeBorderColor }}
        className="absolute left-[20px] sm:left-[33px] top-0 w-[94%] lg:w-[686px] h-[290px] sm:h-[400px] lg:h-[470px] rounded-[16px] border overflow-hidden shadow-[0px_20px_60px_rgba(37,75,148,0.13)] bg-[#F7A8B8] transition-colors duration-300"
      >
        <Image
          src={imageSrc}
          alt="Real Business Growth Case Study"
          fill
          sizes="(max-width: 1024px) 100vw, 686px"
          className="object-cover object-center"
          priority={false}
        />
      </div>
    </div>
  );
};

export default CaseStudiesCardStack;
