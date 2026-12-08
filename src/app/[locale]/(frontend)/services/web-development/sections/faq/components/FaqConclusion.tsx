"use client";

import React from "react";
import { Link } from "@/lib/i18n/routing";

interface FaqConclusionProps {
  title?: string;
  text: string;
  cta?: {
    label: string;
    href: string;
  };
}

/**
 * FaqConclusion Component
 *
 * Pixel-Perfect match to Figma Frame 1686557869:
 * - Dashed divider: Vector 53, 1.5px dashed #BEC8E5
 * - Container: max-w-[1320px], bg #FFFFFF, padding 0px 50px 50px
 * - Typography: DM Sans Regular 24px, line-height 32px, color #495162
 */
export const FaqConclusion: React.FC<FaqConclusionProps> = ({
  title,
  text,
  cta,
}) => {
  return (
    <div className="max-w-[1320px] mx-auto w-full mt-14 sm:mt-16 lg:mt-20 flex flex-col items-start gap-[30px]">
      {/* Vector 53: 1.5px dashed divider */}
      <div
        className="w-full h-0 border-t-[1.5px] border-dashed border-[#BEC8E5]"
        aria-hidden="true"
      />

      {/* Frame 1686557869: Conclusion content with bottom gradient stroke */}
      <div className="w-full p-[1px] rounded-[16px] bg-[linear-gradient(90deg,#305CD8_0%,#903DD1_100%)]">
        <div className="w-full bg-white rounded-[15px] px-4 sm:px-8 lg:px-[50px] pb-6 sm:pb-10 lg:pb-[50px]">
          <div className="max-w-[1220px] space-y-4">
            {title && (
              <h3 className="font-dm-sans font-bold text-xl sm:text-2xl text-[#092856] pt-6 sm:pt-8">
                {title}
              </h3>
            )}
            <p className="font-dm-sans font-normal text-lg sm:text-xl lg:text-[24px] leading-relaxed sm:leading-[30px] lg:leading-[32px] text-[#495162]">
              {text}
            </p>
            {cta && (
              <div className="pt-2">
                <Link
                  href={cta.href}
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#305CD8] hover:bg-[#2348B8] text-white font-dm-sans font-semibold text-sm sm:text-base transition-colors"
                >
                  {cta.label}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FaqConclusion;
