/**
 * Counter Stat Card Component
 *
 * Displays a single key performance metric with a left yellow accent bar,
 * bold DM Sans animated numeric readout, and Manrope metric label.
 */

import React from "react";
import { StatItem } from "../types";

export interface StatCardProps {
  /** Metric configuration including target value, suffix, and label. */
  stat: StatItem;
  /** Ref callback to register the counter element for GSAP count-up. */
  counterRef: (el: HTMLDivElement | null) => void;
}

/**
 * Individual metric column inside the blue Counter strip.
 */
export function StatCard({ stat, counterRef }: StatCardProps) {
  return (
    <div className="flex items-center gap-[12px] lg:gap-[20px]">
      {/* Vertical Yellow Accent Bar (Figma: 4x80px, #EAD53F) */}
      <span
        aria-hidden="true"
        className="w-[4px] h-[56px] sm:h-[64px] lg:h-[80px] bg-yellow flex-shrink-0"
      />

      <div className="flex flex-col gap-[2px] sm:gap-[4px] min-w-0">
        <div
          ref={counterRef}
          className="font-dm-sans font-bold text-[28px] sm:text-[36px] lg:text-[42px] xl:text-[48px] leading-[1.125] xl:leading-[54px] text-white tracking-[-0.02em] whitespace-nowrap"
        >
          {stat.initialDisplay}
        </div>
        <p className="font-manrope font-medium text-[13px] sm:text-[15px] lg:text-[16px] xl:text-[18px] leading-[1.35] lg:leading-[27px] text-white">
          {stat.label}
        </p>
      </div>
    </div>
  );
}
