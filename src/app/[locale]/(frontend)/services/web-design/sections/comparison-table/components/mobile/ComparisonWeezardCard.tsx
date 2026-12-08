import React from "react";
import type { StaticImageData } from "next/image";
import { COMPARISON_ROWS, ComparisonRowData } from "../../data";
import { WeezardCheckIcon, WeezardLogo } from "../ComparisonTableIcons";

export interface ComparisonWeezardCardProps {
  rows?: ComparisonRowData[];
  logo?: StaticImageData | string;
}

/**
 * ComparisonWeezardCard Component
 * 
 * Mobile Card 4: Highlighted Weezard Featured Card
 * - Rich royal blue gradient background (matching desktop featured column)
 * - Centered official white Weezard logo with sparkles in header
 * - Comparison rows with glowing gold/yellow checkmarks and white text
 * - Clean borders and rounded corners
 */
export const ComparisonWeezardCard: React.FC<ComparisonWeezardCardProps> = ({
  rows = COMPARISON_ROWS,
  logo,
}) => {
  return (
    <div
      className="relative w-full rounded-[8px] overflow-hidden bg-[#305CD8] shadow-[0px_20px_60px_rgba(37,75,148,0.13)] border border-solid border-white/20"
    >
      {/* Top-right white ambient glow (Figma 65316:6930 "Ellipse 6640") */}
      <div
        className="absolute -top-[188px] -right-[111px] w-[276px] h-[276px] rounded-full bg-white blur-[100px] pointer-events-none"
        aria-hidden="true"
      />
      {/* Bottom-left yellow ambient glow (Figma 65316:6929 "Ellipse 6639") */}
      <div
        className="absolute -bottom-[154px] -left-[87px] w-[214px] h-[214px] rounded-full bg-[#EAD53F] blur-[100px] pointer-events-none"
        aria-hidden="true"
      />

      {/* Header with Weezard Logo */}
      <div className="relative z-[1] w-full py-[24px] px-4 flex flex-col items-center justify-center border-b border-solid border-white/25">
        <WeezardLogo logoSrc={logo} className="h-[50px] w-auto drop-shadow-sm" />
      </div>

      {/* Rows */}
      <div className="relative z-[1] divide-y divide-solid divide-white/25">
        {rows.map((row, idx) => {
          const cell = row.weezard;
          return (
            <div
              key={row.feature}
              className={`py-[20px] px-[24px] sm:px-[40px] flex items-center gap-[12px] ${
                idx === rows.length - 1 ? "rounded-b-[8px]" : ""
              }`}
            >
              <div className="flex-shrink-0">
                <WeezardCheckIcon className="w-[18px] h-[18px] flex-shrink-0" />
              </div>
              <span className="text-white font-manrope font-normal text-[18px] leading-[27px]">
                {cell.text || "Included"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
