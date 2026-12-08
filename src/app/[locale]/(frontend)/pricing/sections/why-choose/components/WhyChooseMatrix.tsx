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
import {
  WHY_CHOOSE_DATA,
  type WhyChooseRowItem,
} from "../../../data/pricingData";
import WeezardLogoWhite from "../assets/weezard-logo-white.svg";
import CheckMarkIcon from "../assets/check-mark.svg";
import CloseMarkIcon from "../assets/close-mark.svg";

export interface WhyChooseMatrixProps {
  /** Ref attached to matrix rows for GSAP stagger reveal */
  rowsRef: React.RefObject<HTMLDivElement | null>;
  rows?: WhyChooseRowItem[];
}

/**
 * Renders yellow check or red cross indicator for each matrix cell (Figma 65229:8375 & 65229:8378).
 */
function StatusIndicator({ available }: { available: boolean }) {
  return available ? (
    <Image
      src={CheckMarkIcon}
      alt="Included"
      width={24}
      height={24}
      className="w-[24px] h-[24px] mx-auto shrink-0"
    />
  ) : (
    <Image
      src={CloseMarkIcon}
      alt="Not included"
      width={24}
      height={24}
      className="w-[24px] h-[24px] mx-auto shrink-0"
    />
  );
}

export function WhyChooseMatrix({
  rowsRef,
  rows = WHY_CHOOSE_DATA.rows,
}: WhyChooseMatrixProps) {
  const mobileCards: Array<{
    key: "weezard" | "freelancers" | "diyBuilders" | "traditionalAgencies";
    title: string;
    isWeezard?: boolean;
  }> = [
    { key: "weezard", title: "Weezard", isWeezard: true },
    { key: "freelancers", title: "Freelancers" },
    { key: "diyBuilders", title: "DIY Builders" },
    { key: "traditionalAgencies", title: "Traditional Agencies" },
  ];

  return (
    <>
      {/* Desktop 5-Column Matrix (lg+) */}
      <div className="hidden lg:block relative overflow-x-auto pt-[28px]">
        <div className="min-w-[880px] relative">
        {/* Gradient Header Background (z-10) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[80px] rounded-[16px] bg-[linear-gradient(273.04deg,_#C7B0FE_-83.65%,_#305CD8_97.64%)] z-10"
        />

        {/* Highlighted Elevated Weezard Column (Figma 65161:6813: #305CD8 base + top-right white glow + bottom-left #EAD53F glow) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[28px] bottom-0 left-[27.27%] w-[18.18%] rounded-[16px] bg-[#305CD8] overflow-hidden shadow-[0_20px_60px_rgba(37,75,148,0.13)] z-[15]"
        >
          {/* Top-Right White Glow (Ellipse 6640: 276x276) */}
          <span className="absolute -top-[140px] -right-[70px] w-[276px] h-[276px] rounded-full bg-white opacity-65 blur-[100px]" />
          {/* Bottom-Left Yellow Glow (Ellipse 6639: 214x214, #EAD53F) */}
          <span className="absolute -bottom-[110px] -left-[80px] w-[214px] h-[214px] rounded-full bg-[#EAD53F] opacity-75 blur-[100px]" />
        </div>

        {/* Subtle Dark Gradient Column for DIY Builders (Figma 65161:6804) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[80px] bottom-0 left-[63.63%] w-[18.18%] rounded-b-[16px] bg-[#092856] bg-[linear-gradient(180deg,_#305CD8_-54.7%,_rgba(48,92,216,0)_66.9%)] shadow-[0_20px_60px_rgba(37,75,148,0.13)] z-0"
        />

        {/* Header Labels (z-20 so logo & text stay crisp above frosted Weezard column) */}
        <div className="relative z-20 grid grid-cols-[27.27%_18.18%_18.18%_18.18%_18.18%] items-center h-[80px] text-white">
          <div className="px-[24px] lg:px-[28px] font-dm-sans font-normal text-[20px] lg:text-[24px] leading-[1.33]">
            Criteria
          </div>

          <div className="flex items-center justify-center px-[12px] -mt-[22px]">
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

        {/* Comparison Rows (z-20) */}
        <div ref={rowsRef} className="relative z-20">
          {rows.map((row, index) => (
            <div
              key={row.criteria}
              data-stagger-item
              className={`grid grid-cols-[27.27%_18.18%_18.18%_18.18%_18.18%] items-center min-h-[82px] lg:min-h-[92px] ${
                index > 0 ? "border-t border-solid border-[#D3D5E8]/30" : ""
              }`}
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

      {/* Mobile Stacked Provider Cards (< lg, matching Figma 65229:8603) */}
      <div className="lg:hidden flex flex-col gap-[20px]">
        {mobileCards.map((card) => (
          <div
            key={card.key}
            className={`relative rounded-[8px] overflow-hidden ${
              card.isWeezard
                ? "bg-[#305CD8] shadow-[0_20px_60px_rgba(37,75,148,0.13)]"
                : "bg-[#092856] border border-solid border-white"
            }`}
          >
            {card.isWeezard && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden z-0"
              >
                <span className="absolute -top-[100px] -right-[60px] w-[276px] h-[276px] rounded-full bg-white opacity-40 blur-[100px]" />
                <span className="absolute -bottom-[80px] -left-[60px] w-[214px] h-[214px] rounded-full bg-[#EAD53F] opacity-55 blur-[100px]" />
              </div>
            )}

            {/* Card Header (Figma: 390x60, r=8) */}
            <div className="relative z-10 flex items-center justify-center h-[60px] px-[20px] rounded-[8px] bg-[linear-gradient(273.04deg,_#C7B0FE_-83.65%,_#305CD8_97.64%)]">
              {card.isWeezard ? (
                <Image
                  src={WeezardLogoWhite}
                  alt="Weezard"
                  className="w-[97px] h-auto"
                />
              ) : (
                <span className="font-dm-sans font-normal text-[24px] leading-[32px] text-white">
                  {card.title}
                </span>
              )}
            </div>

            {/* Card Rows (Figma: pt-19 pb-20, gap-20, px-30, Manrope 18/27) */}
            <div className="relative z-10 pt-[19px] pb-[20px] flex flex-col gap-[20px]">
              {rows.map((row, idx) => (
                <React.Fragment key={row.criteria}>
                  {idx > 0 && (
                    <div className="w-full border-t border-solid border-[#D3D5E8]/[0.31]" />
                  )}
                  <div className="flex items-center justify-between gap-4 px-[30px] min-h-[27px]">
                    <span className="font-manrope font-normal text-[18px] leading-[27px] text-white">
                      {row.criteria}
                    </span>
                    <span className="shrink-0">
                      <StatusIndicator available={row[card.key]} />
                    </span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
