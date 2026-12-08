"use client";

import React, { useEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { animateCardTilt } from "@/lib/animations/gsap";

interface CaseStudiesCardStackProps {
  imageSrc: StaticImageData | string;
  activeBorderColor?: string;
  title?: string;
  summary?: string;
  metrics?: string[];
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
  title,
  summary,
  metrics,
}) => {
  const stackRef = useRef<HTMLDivElement>(null);
  const cleanMetrics = (metrics ?? []).map((m) => m.trim()).filter(Boolean);
  const hasDetails = Boolean(
    title?.trim() || summary?.trim() || cleanMetrics.length > 0
  );

  useEffect(() => {
    if (!stackRef.current) return;
    return animateCardTilt(stackRef.current, { maxTilt: 3.5, scale: 1.01 });
  }, []);

  return (
    <div
      ref={stackRef}
      className="relative w-full lg:w-[719px] h-[382px] sm:h-[440px] lg:h-[510px] flex-shrink-0 cursor-pointer"
    >
      {/* Layer 3: Bottom Purple Gradient Card (Rectangle 9012) */}
      <div
        style={{
          background:
            "linear-gradient(117.05deg, #DBB0FE 10.45%, #903DD1 77.87%, #4A1F6B 132.39%)",
        }}
        className="absolute left-0 top-[60px] lg:top-[80px] w-full lg:w-[719px] h-[322px] sm:h-[370px] lg:h-[430px] rounded-[16px]"
        aria-hidden="true"
      />

      {/* Layer 2: Middle Royal Blue Gradient Card (Rectangle 9011) */}
      <div
        style={{
          background:
            "linear-gradient(116.55deg, #AAC1FF 0%, #305CD8 13.77%, #193172 149.21%)",
        }}
        className="absolute left-[16px] top-[30px] lg:top-[40px] w-[calc(100%-16px)] lg:w-[703px] h-[336px] sm:h-[385px] lg:h-[450px] rounded-[16px] shadow-[0px_20px_60px_rgba(37,75,148,0.13)]"
        aria-hidden="true"
      />

      {/* Layer 1: Top Hero Image Card (Rectangle 9010) */}
      <div
        style={{ borderColor: activeBorderColor }}
        className="absolute left-[32px] lg:left-[33px] top-0 w-[calc(100%-32px)] lg:w-[686px] h-[350px] sm:h-[400px] lg:h-[470px] rounded-[16px] border overflow-hidden shadow-[0px_20px_60px_rgba(37,75,148,0.13)] bg-[#F7A8B8] transition-colors duration-300"
      >
        {typeof imageSrc === "string" ? (
          <SafeMediaImage
            asset={{
              secureUrl: imageSrc,
              altText: title?.trim() || "Real Business Growth Case Study",
            }}
            alt={title?.trim() || "Real Business Growth Case Study"}
            fill
            sizes="(max-width: 1024px) 100vw, 686px"
            className="object-cover object-center"
            priority={false}
          />
        ) : (
          <Image
            src={imageSrc}
            alt={title?.trim() || "Real Business Growth Case Study"}
            fill
            sizes="(max-width: 1024px) 100vw, 686px"
            className="object-cover object-center"
            priority={false}
          />
        )}

        {/* Active Tab Case Study Narrative & Metrics Overlay */}
        {hasDetails && (
          <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#092856]/95 via-[#092856]/80 to-transparent pt-14 pb-5 px-5 sm:px-7 text-white">
            {cleanMetrics.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2.5">
                {cleanMetrics.map((metric, idx) => (
                  <span
                    key={`${metric}-${idx}`}
                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-dm-sans font-semibold bg-white/15 backdrop-blur-sm border border-white/25 text-white"
                  >
                    {metric}
                  </span>
                ))}
              </div>
            )}
            {title?.trim() && (
              <h3 className="font-dm-sans font-bold text-lg sm:text-xl lg:text-[22px] leading-snug text-white">
                {title.trim()}
              </h3>
            )}
            {summary?.trim() && (
              <p className="mt-1 font-manrope text-xs sm:text-sm leading-relaxed text-white/90 line-clamp-3">
                {summary.trim()}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseStudiesCardStack;
