"use client";

/**
 * ServicesListCard Component
 *
 * Right card in the Services Highlight section (`65164:6845`), featuring
 * an overlapping blue "Services" pill tab on top and 4 complementary digital
 * services with subtle left accent bars and hairline dividers.
 */

import React from "react";
import {
  SERVICES_HIGHLIGHT_DATA,
  type HighlightServiceItem,
} from "../../../data/pricingData";

export interface ServicesListCardProps {
  /** Ref attached to the service list container for GSAP stagger reveal */
  listRef: React.RefObject<HTMLDivElement | null>;
  items?: HighlightServiceItem[];
}

export function ServicesListCard({
  listRef,
  items = SERVICES_HIGHLIGHT_DATA.items,
}: ServicesListCardProps) {
  return (
    <div className="relative pt-[30px] h-full flex flex-col">
      {/* Overlapping "Services" Badge */}
      <div className="absolute top-0 left-[28px] sm:left-[44px] lg:left-[56px] z-20 inline-flex items-center justify-center rounded-[11px] bg-blue px-[20px] py-[8px] shadow-[0_10px_28px_rgba(48,92,216,0.22)]">
        <span className="font-dm-sans font-bold text-[24px] sm:text-[28px] lg:text-subtitle-2 leading-[1.4] text-white">
          {SERVICES_HIGHLIGHT_DATA.badge}
        </span>
      </div>

      {/* Services List Card Container with Figma blue-to-purple gradient border */}
      <div className="relative z-10 flex-1 rounded-[16px] p-[1.5px] bg-[linear-gradient(135deg,#305CD8_0%,#903DD1_100%)] shadow-[0_12px_40px_rgba(9,40,86,0.05)]">
        <div className="h-full rounded-[14.5px] bg-white p-[28px] sm:p-[40px] lg:px-[56px] lg:pt-[85px] lg:pb-[56px] pt-[56px]">
          <div
            ref={listRef}
            className="flex flex-col justify-between h-full"
          >
            {items.map((item, idx) => (
              <div
                key={item.title}
                data-stagger-item
                className={`flex items-stretch gap-[12px] ${
                  idx > 0 ? "border-t border-solid border-[#D8E1FA]" : ""
                } ${
                  idx === 0
                    ? "pb-[20px]"
                    : idx === items.length - 1
                      ? "pt-[20px]"
                      : "py-[20px]"
                }`}
              >
                {/* Left Light-Blue Vertical Accent Bar */}
                <span
                  aria-hidden="true"
                  className="w-[4px] shrink-0 rounded-full bg-[#B9CBFF]"
                />
                <div className="space-y-[6px]">
                  <h3 className="font-dm-sans font-bold text-[20px] sm:text-[22px] lg:text-heading-1 leading-[1.33] text-navy">
                    {item.title}
                  </h3>
                  <p className="font-manrope font-normal text-[15px] sm:text-[16px] lg:text-heading-2 leading-[1.5] text-secondary">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
