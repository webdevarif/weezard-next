"use client";

/**
 * SolutionsIntroCard Component
 *
 * Left card in the Services Highlight section (`65164:6841` & `65164:6844`),
 * combining the "Beyond Websites: Comprehensive Digital Solutions" headline,
 * description, soft blue gradient background, and masked 3D gear visual.
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { animateCardTilt } from "@/lib/animations/gsap";
import { SERVICES_HIGHLIGHT_DATA } from "../../../data/pricingData";
import ServicesVisual from "../assets/services-highlight-visual.webp";
import SafeMediaImage from "@/components/media/SafeMediaImage";

export interface SolutionsIntroCardProps {
  /** Ref passed to the H2 title for Layer 2 GSAP text reveal */
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  /** Ref passed to the description paragraph for Layer 2 GSAP text reveal */
  descRef: React.RefObject<HTMLParagraphElement | null>;
  title?: string;
  visual?: { src: string; alt?: string };
}

export function SolutionsIntroCard({
  titleRef,
  descRef,
  title = SERVICES_HIGHLIGHT_DATA.title,
  visual,
}: SolutionsIntroCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    return animateCardTilt(card, { maxTilt: 4, scale: 1.01 });
  }, []);

  return (
    <div
      ref={cardRef}
      className="relative overflow-hidden rounded-[16px] bg-white bg-[linear-gradient(135deg,_rgba(146,174,255,0.45)_0%,_rgba(255,255,255,0.95)_55%,_#FFFFFF_100%)] border border-[#E5ECF6] p-[28px] sm:p-[36px] lg:p-[40px] pb-[200px] sm:pb-[230px] lg:pb-[270px] min-h-[440px] lg:min-h-[552px]"
    >
      <div className="relative z-10 max-w-[540px]">
        <h2
          ref={titleRef}
          className="font-dm-sans font-bold text-[28px] sm:text-[36px] lg:text-title-2 leading-[1.2] tracking-[-0.02em] text-navy"
        >
          {title}
        </h2>
        <p
          ref={descRef}
          className="font-manrope font-normal text-[16px] sm:text-[17px] lg:text-heading-2 leading-[1.5] text-secondary mt-[16px]"
        >
          {SERVICES_HIGHLIGHT_DATA.description}
        </p>
      </div>

      {/* Masked 3D Gear Visual anchored bottom-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -bottom-[110px] sm:-bottom-[130px] right-0 w-[290px] sm:w-[370px] lg:w-[429px] rounded-tl-[16px] overflow-hidden"
      >
        {visual?.src ? (
          <SafeMediaImage
            asset={{
              secureUrl: visual.src,
              altText: visual.alt || "",
            }}
            alt={visual.alt || ""}
            width={429}
            height={429}
            className="w-full h-auto object-contain"
          />
        ) : (
          <Image
            src={ServicesVisual}
            alt=""
            className="w-full h-auto object-contain"
          />
        )}
      </div>
    </div>
  );
}
