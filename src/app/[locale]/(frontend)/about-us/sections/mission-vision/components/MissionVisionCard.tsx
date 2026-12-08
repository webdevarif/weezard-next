"use client";

/**
 * Mission & Vision Card Component
 *
 * Displays either the Vision or Mission statement inside a clean rounded
 * white card with bottom-right illustration and tactile 3D pointer tilt.
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { gsap, animateCardTilt } from "@/lib/animations/gsap";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import type { MissionVisionItem } from "../types";

interface MissionVisionCardProps {
  item: MissionVisionItem;
}

export function MissionVisionCard({ item }: MissionVisionCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;

    let cleanupTilt: (() => void) | undefined;
    const ctx = gsap.context(() => {
      cleanupTilt = animateCardTilt(cardRef.current!, {
        maxTilt: 4,
        scale: 1.01,
      });
    }, cardRef);

    return () => {
      cleanupTilt?.();
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={cardRef}
      className={cn(
        "relative flex min-h-[220px] cursor-pointer flex-col justify-between overflow-hidden rounded-[16px] border border-solid border-[#E0E6F6]/70 bg-white p-[28px] shadow-[0_10px_40px_rgba(37,75,148,0.06)] transition-shadow duration-300 hover:shadow-[0_20px_60px_rgba(37,75,148,0.13)] sm:p-[36px] lg:min-h-[258px] lg:p-[40px]"
      )}
    >
      <div className="relative z-10 max-w-[424px] space-y-[12px] lg:space-y-[16px] pr-[90px] sm:pr-[120px] lg:pr-0">
        <h3 className="font-dm-sans text-[26px] font-bold leading-[1.25] text-navy sm:text-[30px] lg:text-[32px] lg:leading-[45px]">
          {item.title}
        </h3>
        <p className="font-dm-sans text-[17px] font-normal leading-[1.4] text-secondary sm:text-[20px] lg:text-[24px] lg:leading-[32px]">
          {item.description}
        </p>
      </div>

      {/* Bottom-right decorative 3D icon matching Figma 140x140 placement */}
      <div className="pointer-events-none absolute bottom-[14px] right-[16px] flex h-[96px] w-[96px] items-center justify-center sm:h-[120px] sm:w-[120px] lg:bottom-[24px] lg:right-[24px] lg:h-[140px] lg:w-[140px]">
        {typeof item.icon === "string" ? (
          <SafeMediaImage
            asset={{ secureUrl: item.icon, altText: item.iconAlt }}
            alt={item.iconAlt}
            width={140}
            height={140}
            className="h-auto max-h-full w-auto max-w-full object-contain select-none"
          />
        ) : (
          <Image
            src={item.icon}
            alt={item.iconAlt}
            className="h-auto max-h-full w-auto max-w-full object-contain select-none"
          />
        )}
      </div>
    </div>
  );
}
