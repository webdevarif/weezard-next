import React from "react";
import { LightningIcon } from "../ComparisonTableIcons";
import { COMPARISON_ROWS, ComparisonRowData } from "../../data";

export interface ComparisonFeatureCardProps {
  rows?: ComparisonRowData[];
}

/**
 * ComparisonFeatureCard Component
 * 
 * Mobile Card 1: Feature / Provider List
 * - Header pill with gradient background and Lightning icon
 * - Feature name rows with light ice blue background (#EEF2F9)
 * - Exact responsive typography and border separators
 */
export const ComparisonFeatureCard: React.FC<ComparisonFeatureCardProps> = ({
  rows = COMPARISON_ROWS,
}) => {
  return (
    <div className="w-full rounded-[8px] overflow-hidden shadow-sm border border-solid border-[#D0DCF2]">
      {/* Header Badge */}
      <div
        className="w-full h-[60px] px-[24px] sm:px-[40px] flex items-center justify-center gap-[13px] rounded-t-[8px]"
        style={{
          background: "linear-gradient(90deg, #4F70F4 0%, #6E88F8 100%)",
        }}
      >
        <LightningIcon className="w-[32px] h-[32px] flex-shrink-0" />
        <span className="text-white font-manrope font-bold text-[18px] leading-[27px]">
          Feature / Provider
        </span>
      </div>

      {/* Feature Rows */}
      <div className="bg-[#EEF2F9] divide-y divide-solid divide-[#D9E2F2]">
        {rows.map((row, idx) => (
          <div
            key={row.feature}
            className={`py-[20px] px-[24px] sm:px-[40px] flex items-center min-h-[67px] ${
              idx === rows.length - 1 ? "rounded-b-[8px]" : ""
            }`}
          >
            <span className="text-[#092856] font-manrope font-medium text-[18px] leading-[27px]">
              {row.feature}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
