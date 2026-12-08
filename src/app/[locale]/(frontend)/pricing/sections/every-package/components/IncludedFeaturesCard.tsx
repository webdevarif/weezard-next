"use client";

/**
 * IncludedFeaturesCard Component
 *
 * Left card in the Every Package section (`65161:6662`), displaying the
 * "Included in all packages:" heading, 6 core deliverables with corner-down-right
 * icons, and a decorative 3D price-tag render anchored in the bottom-right corner.
 */

import React from "react";
import Image from "next/image";
import { EVERY_PACKAGE_DATA } from "../../../data/pricingData";
import PriceTag3d from "../assets/price-tag-3d.png";
import SafeMediaImage from "@/components/media/SafeMediaImage";

export interface IncludedFeaturesCardProps {
  /** Ref passed to the feature list container for GSAP stagger animation */
  listRef: React.RefObject<HTMLUListElement | null>;
  items?: string[];
  priceTag?: { src: string; alt?: string };
}

/**
 * Small right-down corner arrow icon matching Figma `right-down` (65140:6181).
 */
function RightDownArrowIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-[20px] h-[20px] lg:w-[24px] lg:h-[24px] shrink-0 text-blue"
    >
      <path
        d="M6.5 6.5V13.5C6.5 14.0523 6.94772 14.5 7.5 14.5H16.5M16.5 14.5L13 11M16.5 14.5L13 18"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IncludedFeaturesCard({
  listRef,
  items,
  priceTag,
}: IncludedFeaturesCardProps) {
  const resolvedItems =
    items && items.length > 0
      ? items
      : EVERY_PACKAGE_DATA.features.map((f) => f.label);

  return (
    <div className="relative overflow-hidden rounded-[16px] bg-white bg-[linear-gradient(135deg,_rgba(48,92,216,0.15)_0%,_rgba(235,241,255,0.55)_42%,_#FFFFFF_100%)] border border-solid border-[#E5ECF6]/70 p-[24px] sm:p-[36px] lg:py-[50px] lg:px-[40px] flex items-center min-h-[346px] lg:min-h-[487px]">
      <div className="relative z-10 w-full max-w-[380px]">
        <h3 className="font-dm-sans font-bold text-[24px] sm:text-[28px] lg:text-subtitle-2 leading-[1.35] text-navy mb-[24px] lg:mb-[30px]">
          {EVERY_PACKAGE_DATA.cardTitle}
        </h3>

        <ul ref={listRef} className="space-y-[18px] lg:space-y-[24px]">
          {resolvedItems.map((label, index) => (
            <li
              key={`${label}-${index}`}
              data-stagger-item
              className="flex items-center gap-[10px]"
            >
              <RightDownArrowIcon />
              <span className="font-dm-sans font-normal text-[18px] sm:text-[20px] lg:text-[24px] leading-[1.33] text-navy">
                {label}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Decorative 3D Price Tag Graphic */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -bottom-[36px] -right-[70px] sm:-right-[45px] lg:-right-[55px] w-[240px] sm:w-[320px] lg:w-[390px] opacity-95"
      >
        {priceTag?.src ? (
          <SafeMediaImage
            asset={{
              secureUrl: priceTag.src,
              altText: priceTag.alt || "",
            }}
            alt={priceTag.alt || ""}
            width={390}
            height={390}
            className="w-full h-auto"
          />
        ) : (
          <Image src={PriceTag3d} alt="" className="w-full h-auto" />
        )}
      </div>
    </div>
  );
}
