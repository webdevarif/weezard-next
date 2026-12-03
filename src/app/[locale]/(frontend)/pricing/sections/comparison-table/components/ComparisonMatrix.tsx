"use client";

/**
 * ComparisonMatrix Component
 *
 * Renders the 4-column feature comparison matrix (`Features`, `Starter`,
 * `Growth`, `Growth+`) matching Figma node `65229:8157`, including the
 * gradient header bar, frosted highlighted Growth column, and responsive
 * horizontal scroll container on mobile viewports.
 */

import React from "react";
import { COMPARISON_TABLE_DATA } from "../../../data/pricingData";
import {
  CloverPlanBadgeIcon,
  MatrixCheckIcon,
  MatrixCrossIcon,
  StarterPlanBadgeIcon,
  ThunderboltIcon,
} from "./ComparisonIcons";

export interface ComparisonMatrixProps {
  /** Ref attached to the table body for staggered row reveal */
  bodyRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Renders a boolean check/cross icon or a formatted tier text label.
 */
function CellValue({ value }: { value: boolean | string }) {
  if (typeof value === "boolean") {
    return value ? <MatrixCheckIcon color="#305CD8" /> : <MatrixCrossIcon />;
  }
  return (
    <span className="font-manrope font-medium text-[15px] sm:text-[17px] lg:text-[18px] leading-[1.5] text-navy">
      {value}
    </span>
  );
}

export function ComparisonMatrix({ bodyRef }: ComparisonMatrixProps) {
  return (
    <div className="relative rounded-[16px] bg-[#EEF2F9] overflow-hidden border border-[#DFE6F4]">
      <div className="overflow-x-auto">
        <div className="min-w-[780px] relative">
          {/* Frosted Highlight Backdrop for the Featured "Growth" Column (cols: 34% / 22% / 22% / 22%) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[80px] bottom-0 left-[56%] w-[22%] bg-[linear-gradient(180deg,_rgba(255,255,255,0.22)_0%,_rgba(255,255,255,0.75)_100%)] backdrop-blur-[22px] border-x border-[#305CD8]/25 rounded-b-[16px] z-0"
          />

          {/* Vertical Divider after the Features Column */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[80px] bottom-0 left-[34%] w-px bg-[#D3D5E8]/60 z-0"
          />

          {/* Gradient Table Header Bar */}
          <div className="relative z-10 grid grid-cols-[34%_22%_22%_22%] items-center h-[76px] sm:h-[80px] bg-[linear-gradient(273.04deg,_#C7B0FE_-83.65%,_#305CD8_97.64%)] rounded-[16px] text-white">
            <div className="flex items-center gap-[12px] px-[24px] lg:px-[28px]">
              <ThunderboltIcon />
              <span className="font-dm-sans font-medium text-[20px] lg:text-[24px] leading-[1.33]">
                Features
              </span>
            </div>

            <div className="flex items-center justify-center gap-[10px] px-[12px]">
              <StarterPlanBadgeIcon />
              <span className="font-dm-sans font-medium text-[20px] lg:text-[24px] leading-[1.33]">
                Starter
              </span>
            </div>

            <div className="flex items-center justify-center gap-[10px] px-[12px]">
              <CloverPlanBadgeIcon />
              <span className="font-dm-sans font-medium text-[20px] lg:text-[24px] leading-[1.33]">
                Growth
              </span>
            </div>

            <div className="flex items-center justify-center gap-[10px] px-[12px]">
              <CloverPlanBadgeIcon />
              <span className="font-dm-sans font-medium text-[20px] lg:text-[24px] leading-[1.33]">
                Growth+
              </span>
            </div>
          </div>

          {/* Feature Rows */}
          <div ref={bodyRef} className="relative z-10 divide-y divide-[#D3D5E8]/55">
            {COMPARISON_TABLE_DATA.rows.map((row) => (
              <div
                key={row.feature}
                data-stagger-item
                className="grid grid-cols-[34%_22%_22%_22%] items-center min-h-[78px] lg:min-h-[92px] transition-colors hover:bg-white/35"
              >
                <div className="px-[24px] lg:px-[28px] py-[16px] font-dm-sans font-normal text-[17px] sm:text-[20px] lg:text-[24px] leading-[1.33] text-navy">
                  {row.feature}
                </div>
                <div className="px-[12px] py-[16px] text-center flex items-center justify-center">
                  <CellValue value={row.starter} />
                </div>
                <div className="px-[12px] py-[16px] text-center flex items-center justify-center">
                  <CellValue value={row.growth} />
                </div>
                <div className="px-[12px] py-[16px] text-center flex items-center justify-center">
                  <CellValue value={row.growthPlus} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
