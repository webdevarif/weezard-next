/**
 * LocationPinCard Subcomponent
 *
 * Renders an office location card with country flag/badge, street address,
 * WhatsApp phone link, and an animated radial beacon dot matching Figma
 * nodes 65073:4831 and 65073:4832.
 */

"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { animateCardTilt } from "@/lib/animations/gsap";
import WhatsappIcon from "../assets/whatsapp-icon.svg";
import { OfficeLocation } from "../types";
import { cn } from "@/lib/utils";
import SafeMediaImage from "@/components/media/SafeMediaImage";

export interface LocationPinCardProps {
  location: OfficeLocation;
  floating?: boolean;
  isExpanded?: boolean;
  onToggle?: () => void;
}

/**
 * Interactive floating office card + beacon pin for the world map.
 * Supports tap-to-enlarge animation on mobile viewports.
 */
export const LocationPinCard: React.FC<LocationPinCardProps> = ({
  location,
  floating = false,
  isExpanded = false,
  onToggle,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current || window.innerWidth < 768) return;
    return animateCardTilt(cardRef.current, { maxTilt: 5, scale: 1.03 });
  }, []);

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    onToggle?.();
  };

  return (
    <div
      className={cn(
        "flex flex-col items-center transition-all duration-300 ease-out",
        floating ? "absolute -translate-x-1/2 -translate-y-full" : "",
        isExpanded ? "z-30 md:z-[10]" : "z-[10]"
      )}
      style={
        floating
          ? { left: location.position.left, top: location.position.top }
          : undefined
      }
    >
      {/* Outer scale wrapper for mobile tap-to-enlarge (kept separate from GSAP tilt ref) */}
      <div
        className={cn(
          "transition-transform duration-300 ease-out origin-bottom",
          isExpanded ? "scale-[1.9] md:scale-100" : "scale-100"
        )}
      >
        {/* Floating white office info card (compact on mobile, tap to enlarge) */}
        <div
          ref={cardRef}
          role="button"
          tabIndex={0}
          aria-expanded={isExpanded}
          onClick={handleCardClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onToggle?.();
            }
          }}
          className={cn(
            "w-[86px] md:w-[178px] rounded-[4px] md:rounded-[6px] bg-white border px-[5px] py-[4px] md:px-[11px] md:py-[9px] cursor-pointer md:cursor-default transition-all duration-300 ease-out",
            isExpanded
              ? "border-blue shadow-[0_24px_60px_rgba(37,75,148,0.4)] md:border-blue/25 md:shadow-[0_20px_50px_rgba(37,75,148,0.28)]"
              : "border-blue/25 shadow-[0_10px_24px_rgba(37,75,148,0.32)] md:shadow-[0_20px_50px_rgba(37,75,148,0.28)]"
          )}
        >
        <div className="flex items-start gap-[4px] md:gap-[8px]">
          {location.flagImage ? (
            typeof location.flagImage === "string" ? (
              <SafeMediaImage
                asset={{
                  secureUrl: location.flagImage,
                  altText: `${location.country} flag`,
                }}
                alt={`${location.country} flag`}
                width={24}
                height={24}
                className="w-[12px] h-[12px] md:w-[24px] md:h-[24px] rounded-full object-cover shrink-0 mt-[1px]"
              />
            ) : (
              <Image
                src={location.flagImage}
                alt={`${location.country} flag`}
                width={24}
                height={24}
                className="w-[12px] h-[12px] md:w-[24px] md:h-[24px] rounded-full object-cover shrink-0 mt-[1px]"
              />
            )
          ) : (
            <span
              aria-label={`${location.country} flag`}
              className="w-[12px] h-[12px] md:w-[24px] md:h-[24px] rounded-full bg-[#128334] flex items-center justify-center shrink-0 mt-[1px]"
            >
              <span className="w-[6px] h-[6px] md:w-[12px] md:h-[12px] rounded-full bg-[#FF0000]" />
            </span>
          )}

          <div className="min-w-0 font-manrope">
            <h3 className="text-[7px] md:text-[14px] font-bold leading-[10px] md:leading-[20px] text-navy truncate">
              {location.country}
            </h3>
            <p className="text-[6.5px] md:text-[13px] font-normal leading-[10px] md:leading-[20px] text-secondary truncate">
              {location.address}
            </p>
            <a
              href={location.phoneHref}
              onClick={(e) => {
                // On mobile, first tap expands the compact card; second tap opens WhatsApp
                if (!isExpanded && window.innerWidth < 768) {
                  e.preventDefault();
                  return;
                }
                e.stopPropagation();
              }}
              className="inline-flex items-center gap-[2px] md:gap-[4px] mt-[1px] md:mt-[2px] text-[6.5px] md:text-[14px] font-bold leading-[10px] md:leading-[20px] text-blue hover:underline"
            >
              <Image
                src={WhatsappIcon}
                alt="WhatsApp"
                width={18}
                height={18}
                className="w-[9px] h-[9px] md:w-[18px] md:h-[18px] shrink-0"
              />
              <span>{location.phone}</span>
            </a>
          </div>
        </div>
        </div>
      </div>

      {/* Glowing radar beacon dot beneath the card */}
      {floating && (
        <div className="flex relative w-[14px] h-[14px] md:w-[26px] md:h-[26px] items-center justify-center mt-[2px]">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[radial-gradient(circle,#305CD8_0%,#C7B0FE_100%)] opacity-50 animate-ping"
          />
          <span
            aria-hidden="true"
            className="relative w-[8px] h-[8px] md:w-[16px] md:h-[16px] rounded-full bg-[radial-gradient(circle,#C7B0FE_0%,#305CD8_100%)] opacity-90 shadow-[0_0_12px_rgba(48,92,216,0.5)]"
          />
        </div>
      )}
    </div>
  );
};
