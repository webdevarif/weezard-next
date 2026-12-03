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
        className="w-full rounded-[16px] bg-white/20 p-[20px] backdrop-blur-[107px] sm:p-[24px]"
      >
        <div className="grid grid-cols-2 gap-x-[20px] gap-y-[20px] md:flex md:flex-nowrap md:items-center md:justify-between md:gap-0">
          {items.map((item, index) => (
            <Fragment key={item.label}>
              {index > 0 && (
                <Separator
                  orientation="vertical"
                  className="mx-[20px] hidden h-[60px] shrink-0 bg-white/80 md:block lg:mx-[28px]"
                />
              )}

              <div
                data-hero-meta-item=""
                className="min-w-0 flex-1"
              >
                <p className="mb-[6px] font-manrope text-[14px] font-medium leading-[1.4] text-white/90 lg:mb-[8px] lg:text-heading-2">
                  {item.label}
                </p>

                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate font-dm-sans text-[16px] font-bold leading-[1.35] text-white transition-opacity hover:underline hover:opacity-90 sm:text-[18px] lg:text-heading-1"
                  >
                    {item.value}
                  </a>
                ) : (
                  <div className="truncate font-dm-sans text-[16px] font-bold leading-[1.35] text-white sm:text-[18px] lg:text-heading-1">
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
