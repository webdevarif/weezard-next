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
      className="bg-blue text-white rounded-[16px] px-[22px] py-[28px] sm:px-[30px] sm:py-[40px] lg:py-[45px] shadow-[0_24px_60px_rgba(9,40,86,0.14)]"
    >
      <ul className="space-y-[20px] lg:space-y-[24px]">
        {items.map((item, idx) => (
          <React.Fragment key={item.id}>
            <li className="flex items-center gap-[12px]">
              <Image
                src={YellowArrow}
                alt=""
                aria-hidden="true"
                width={39}
                height={16}
                className="w-[30px] sm:w-[39px] h-auto shrink-0 select-none"
              />
              <span className="font-dm-sans font-medium text-[17px] sm:text-[20px] lg:text-[24px] leading-[1.33] text-white">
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
