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

export interface LocationPinCardProps {
  location: OfficeLocation;
  floating?: boolean;
}

/**
 * Interactive floating office card + beacon pin for the world map.
 */
export const LocationPinCard: React.FC<LocationPinCardProps> = ({
  location,
  floating = false,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;
    return animateCardTilt(cardRef.current, { maxTilt: 5, scale: 1.03 });
  }, []);

  return (
    <div
      className={cn(
        "flex flex-col items-center",
        floating ? "md:absolute md:-translate-x-1/2 md:-translate-y-full z-[10]" : ""
      )}
      style={
        floating
          ? { left: location.position.left, top: location.position.top }
          : undefined
      }
    >
      {/* Floating white office info card */}
      <div
        ref={cardRef}
        className="w-full md:w-[178px] rounded-[6px] bg-white border border-blue/25 px-[11px] py-[9px] shadow-[0_20px_50px_rgba(37,75,148,0.28)]"
      >
        <div className="flex items-start gap-[8px]">
          {location.flagImage ? (
            <Image
              src={location.flagImage}
              alt={`${location.country} flag`}
              width={24}
              height={24}
              className="w-[24px] h-[24px] rounded-full object-cover shrink-0 mt-[1px]"
            />
          ) : (
            <span
              aria-label={`${location.country} flag`}
              className="w-[24px] h-[24px] rounded-full bg-[#128334] flex items-center justify-center shrink-0 mt-[1px]"
            >
              <span className="w-[12px] h-[12px] rounded-full bg-[#FF0000]" />
            </span>
          )}

          <div className="min-w-0 font-manrope">
            <h3 className="text-[14px] font-bold leading-[20px] text-navy truncate">
              {location.country}
            </h3>
            <p className="text-[13px] font-normal leading-[20px] text-secondary truncate">
              {location.address}
            </p>
            <a
              href={location.phoneHref}
              className="inline-flex items-center gap-[4px] mt-[2px] text-[14px] font-bold leading-[20px] text-blue hover:underline"
            >
              <Image
                src={WhatsappIcon}
                alt="WhatsApp"
                width={18}
                height={18}
                className="w-[18px] h-[18px] shrink-0"
              />
              <span>{location.phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Glowing radar beacon dot beneath the card on desktop */}
      {floating && (
        <div className="hidden md:flex relative w-[26px] h-[26px] items-center justify-center mt-[2px]">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[radial-gradient(circle,#305CD8_0%,#C7B0FE_100%)] opacity-50 animate-ping"
          />
          <span
            aria-hidden="true"
            className="relative w-[16px] h-[16px] rounded-full bg-[radial-gradient(circle,#C7B0FE_0%,#305CD8_100%)] opacity-90 shadow-[0_0_12px_rgba(48,92,216,0.5)]"
          />
        </div>
      )}
    </div>
  );
};
