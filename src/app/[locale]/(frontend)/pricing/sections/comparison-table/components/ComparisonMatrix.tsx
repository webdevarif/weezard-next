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
import {
  COMPARISON_TABLE_DATA,
  type ComparisonRowItem,
} from "../../../data/pricingData";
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
  rows?: ComparisonRowItem[];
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

export function ComparisonMatrix({
  bodyRef,
  rows = COMPARISON_TABLE_DATA.rows,
}: ComparisonMatrixProps) {
  return (
    <div className="relative rounded-[16px] bg-[#EEF2F9] overflow-hidden">
      <div className="overflow-x-auto">
        <div className="min-w-[780px] relative">
          {/* Vertical Divider after the Features Column (Figma 65151:6235) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[80px] bottom-0 left-[34%] w-px bg-[#C9CFE6] z-20"
          />

          {/* Gradient Table Header Background (z-10) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[76px] sm:h-[80px] bg-[linear-gradient(273.04deg,_#C7B0FE_-83.65%,_#305CD8_97.64%)] rounded-[16px] z-10"
          />

          {/* Frosted Highlight Backdrop for the Featured "Growth" Column (Figma 65145:6233: z-[15] over header bg & table rows, under z-20 text/icons) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-[56%] w-[22%] bg-[linear-gradient(180deg,_rgba(255,255,255,0.22)_0%,_rgba(255,255,255,0.75)_100%)] backdrop-blur-[22px] border border-solid border-[#305CD8]/50 rounded-[16px] shadow-[0_10px_36px_rgba(48,92,216,0.08)] z-[15]"
          />

          {/* Table Header Labels (z-20 so text & icons stay crisp above Growth frosted glass) */}
          <div className="relative z-20 grid grid-cols-[34%_22%_22%_22%] items-center h-[76px] sm:h-[80px] text-white">
            <div className="flex items-center gap-[13px] px-[24px] lg:px-[28px]">
              <ThunderboltIcon />
              <span className="font-dm-sans font-normal text-[20px] lg:text-[24px] leading-[32px]">
                Features
              </span>
            </div>

            <div className="flex items-center justify-center gap-[10px] px-[12px]">
              <StarterPlanBadgeIcon />
              <span className="font-dm-sans font-normal text-[20px] lg:text-[24px] leading-[32px]">
                Starter
              </span>
            </div>

            <div className="flex items-center justify-center gap-[10px] px-[12px]">
              <CloverPlanBadgeIcon />
              <span className="font-dm-sans font-normal text-[20px] lg:text-[24px] leading-[32px]">
                Growth
              </span>
            </div>

            <div className="flex items-center justify-center gap-[10px] px-[12px]">
              <CloverPlanBadgeIcon />
              <span className="font-dm-sans font-normal text-[20px] lg:text-[24px] leading-[32px]">
                Growth+
              </span>
            </div>
          </div>

          {/* Feature Rows (z-20 so text & icons stay crisp above frosted backdrop) */}
          <div ref={bodyRef} className="relative z-20">
            {rows.map((row, index) => (
              <div
                key={`${row.feature}-${index}`}
                data-stagger-item
                className={`grid grid-cols-[34%_22%_22%_22%] items-center min-h-[78px] lg:min-h-[92px] transition-colors hover:bg-white/35 ${
                  index > 0 ? "border-t border-solid border-[#C9CFE6]" : ""
                }`}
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
