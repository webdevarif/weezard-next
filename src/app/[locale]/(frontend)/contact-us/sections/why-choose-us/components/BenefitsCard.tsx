/**
 * BenefitsCard Subcomponent
 *
 * Overlapping royal-blue card (`#305CD8`) displaying Weezard's 5 core
 * small-business value propositions with yellow directional arrow icons
 * and soft gradient dividers.
 */

"use client";

import React from "react";
import Image from "next/image";
import YellowArrow from "../assets/yellow-arrow.svg";
import { BenefitItem } from "../types";

export interface BenefitsCardProps {
  items: BenefitItem[];
  cardRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Renders the overlapping blue benefits list card.
 */
export const BenefitsCard: React.FC<BenefitsCardProps> = ({
  items,
  cardRef,
}) => {
  return (
    <div
      ref={cardRef}
      className="bg-blue text-white rounded-[8px] lg:rounded-[16px] px-[16px] py-[24px] sm:px-[30px] sm:py-[40px] lg:py-[45px] shadow-[0_24px_60px_rgba(9,40,86,0.14)]"
    >
      <ul className="space-y-[10px] lg:space-y-[24px]">
        {items.map((item, idx) => (
          <React.Fragment key={item.id}>
            <li className="flex items-center gap-[12px]">
              {/* Mobile 16x16 yellow starburst matching Figma 65068:12885 */}
              <svg
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
                className="w-[16px] h-[16px] shrink-0 lg:hidden select-none"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M10.8 0L7.2 0L7.2 4.65441L3.90884 1.36325L1.36325 3.90883L4.65442 7.2L0 7.2L0 10.8H4.65441L1.36325 14.0911L3.90884 16.6368L7.2 13.3456L7.2 18H10.8L10.8 13.3456L14.0912 16.6368L16.6368 14.0912L13.3456 10.8L18 10.8V7.2L13.3456 7.2L16.6368 3.90883L14.0912 1.36324L10.8 4.65441V0Z"
                  fill="#EAD53F"
                />
              </svg>
              {/* Desktop directional yellow arrow */}
              <Image
                src={YellowArrow}
                alt=""
                aria-hidden="true"
                width={39}
                height={16}
                className="hidden lg:block w-[39px] h-auto shrink-0 select-none"
              />
              <span className="font-manrope lg:font-dm-sans font-medium text-[16px] sm:text-[20px] lg:text-[24px] leading-[27px] lg:leading-[1.33] text-white">
                {item.text}
              </span>
            </li>
            {idx < items.length - 1 && (
              <li
                aria-hidden="true"
                className="h-[1px] w-full opacity-50 bg-[linear-gradient(90deg,rgba(255,255,255,1)_0%,rgba(98,131,222,1)_100%)]"
              />
            )}
          </React.Fragment>
        ))}
      </ul>
    </div>
  );
};
