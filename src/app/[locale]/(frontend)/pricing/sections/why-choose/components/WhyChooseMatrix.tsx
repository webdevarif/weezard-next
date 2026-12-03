"use client";

/**
 * WhyChooseMatrix Component
 *
 * Renders the 5-column comparison matrix ("Weezard vs. The Rest") matching
 * Figma node `65161:6690`, featuring:
 * - Gradient header bar (`#C7B0FE` -> `#305CD8`)
 * - Elevated full-height blue Weezard column with white logo
 * - Dark navy gradient backdrop on the DIY Builders column
 * - Yellow checkmarks (`#EAD53F`) and red crosses (`#F44336`)
 */

import React from "react";
import Image from "next/image";
import { WHY_CHOOSE_DATA } from "../../../data/pricingData";
import {
  MatrixCheckIcon,
  MatrixCrossIcon,
} from "../../comparison-table/components/ComparisonIcons";
import WeezardLogoWhite from "../assets/weezard-logo-white.svg";

export interface WhyChooseMatrixProps {
  /** Ref attached to matrix rows for GSAP stagger reveal */
  rowsRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Renders yellow check or red cross indicator for each matrix cell.
 */
function StatusIndicator({ available }: { available: boolean }) {
  return available ? (
    <MatrixCheckIcon color="#EAD53F" />
  ) : (
    <MatrixCrossIcon />
  );
}

export function WhyChooseMatrix({ rowsRef }: WhyChooseMatrixProps) {
  return (
    <div className="relative overflow-x-auto pt-[28px]">
      <div className="min-w-[880px] relative">
        {/* Highlighted Elevated Weezard Column (starts 28px above the header bar) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[28px] bottom-0 left-[27.27%] w-[18.18%] rounded-[16px] bg-blue shadow-[0_20px_60px_rgba(37,75,148,0.13)] z-[1]"
        />

        {/* Subtle Dark Gradient Column for DIY Builders */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[80px] bottom-0 left-[63.63%] w-[18.18%] rounded-b-[16px] bg-[#092856] bg-[linear-gradient(180deg,_rgba(48,92,216,0.55)_-54%,_rgba(48,92,216,0)_67%)] shadow-[0_20px_60px_rgba(37,75,148,0.13)] z-0"
        />

        {/* Gradient Header Bar */}
        <div className="relative z-10 grid grid-cols-[27.27%_18.18%_18.18%_18.18%_18.18%] items-center h-[80px] rounded-[16px] bg-[linear-gradient(273.04deg,_#C7B0FE_-83.65%,_#305CD8_97.64%)] text-white">
          <div className="px-[24px] lg:px-[28px] font-dm-sans font-normal text-[20px] lg:text-[24px] leading-[1.33]">
            Criteria
          </div>

          <div className="flex items-center justify-center px-[12px] -mt-[14px]">
            <Image
              src={WeezardLogoWhite}
              alt="Weezard"
              className="w-[130px] lg:w-[160px] h-auto"
            />
          </div>

          <div className="px-[12px] text-center font-dm-sans font-normal text-[20px] lg:text-[24px] leading-[1.33]">
            Freelancers
          </div>

          <div className="px-[12px] text-center font-dm-sans font-normal text-[20px] lg:text-[24px] leading-[1.33]">
            DIY Builders
          </div>

          <div className="px-[16px] text-center font-dm-sans font-normal text-[18px] lg:text-[22px] leading-[1.25]">
            Traditional Agencies
          </div>
        </div>

        {/* Comparison Rows */}
        <div ref={rowsRef} className="relative z-10 divide-y divide-[#D3D5E8]/30">
          {WHY_CHOOSE_DATA.rows.map((row) => (
            <div
              key={row.criteria}
              data-stagger-item
              className="grid grid-cols-[27.27%_18.18%_18.18%_18.18%_18.18%] items-center min-h-[82px] lg:min-h-[92px]"
            >
              <div className="px-[24px] lg:px-[28px] py-[16px] font-dm-sans font-normal text-[18px] lg:text-[24px] leading-[1.33] text-white">
                {row.criteria}
              </div>
              <div className="px-[12px] py-[16px] flex justify-center">
                <StatusIndicator available={row.weezard} />
              </div>
              <div className="px-[12px] py-[16px] flex justify-center">
                <StatusIndicator available={row.freelancers} />
              </div>
              <div className="px-[12px] py-[16px] flex justify-center">
                <StatusIndicator available={row.diyBuilders} />
              </div>
              <div className="px-[12px] py-[16px] flex justify-center">
                <StatusIndicator available={row.traditionalAgencies} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
