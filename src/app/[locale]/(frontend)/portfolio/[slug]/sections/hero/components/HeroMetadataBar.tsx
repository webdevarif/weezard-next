"use client";

/**
 * Hero Metadata Bar Component
 *
 * Renders the frosted-glass metadata strip inside the Portfolio Single Hero:
 * - Semi-transparent white surface (`bg-white/20`) with `backdrop-blur-[107px]`
 * - Vertical dividers between items on tablet/desktop (`md+`)
 * - Balanced 2-column grid on mobile viewports (< 768px)
 */

import React, { forwardRef, Fragment } from "react";
import { Separator } from "@/app/[locale]/components/ui/separator";
import type { CaseStudyMetaItem } from "../../../types";

interface HeroMetadataBarProps {
  items: CaseStudyMetaItem[];
}

export const HeroMetadataBar = forwardRef<HTMLDivElement, HeroMetadataBarProps>(
  function HeroMetadataBar({ items }, ref) {
    return (
      <div
        ref={ref}
        className="w-full rounded-[16px] bg-white/20 p-[24px] backdrop-blur-[107px]"
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-y-[12px] md:flex md:flex-wrap md:items-center md:justify-between md:gap-y-4">
          {items.map((item, index) => (
            <Fragment key={`${item.label}-${index}`}>
              {index > 0 && (
                <Separator
                  orientation="vertical"
                  className={
                    index % 2 === 1
                      ? "mx-[16px] block h-[60px] shrink-0 bg-white md:mx-[20px] md:bg-white/80 lg:mx-[28px]"
                      : "mx-[20px] hidden h-[60px] shrink-0 bg-white/80 md:block lg:mx-[28px]"
                  }
                />
              )}

              <div
                data-hero-meta-item=""
                className="min-w-0 flex-1"
              >
                <p className="mb-[8px] font-manrope text-[14px] font-medium leading-[20px] text-white/90 lg:text-heading-2">
                  {item.label}
                </p>

                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate font-manrope text-[16px] font-bold leading-[24px] text-white transition-opacity hover:underline hover:opacity-90 sm:text-[18px] lg:font-dm-sans lg:text-heading-1"
                  >
                    {item.value}
                  </a>
                ) : (
                  <div className="truncate font-manrope text-[16px] font-bold leading-[24px] text-white sm:text-[18px] lg:font-dm-sans lg:text-heading-1">
                    {item.value}
                  </div>
                )}
              </div>
            </Fragment>
          ))}
        </div>
      </div>
    );
  }
);
