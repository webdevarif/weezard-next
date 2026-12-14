/**
 * Testimonials Pagination Component
 *
 * Circular arrow controls and numbered page indicators matching Figma
 * Navigation Container 68261:29800.
 */

import React from "react";
import { cn } from "@/lib/utils";
import { SliderArrowButton } from "@/app/[locale]/components/ui/slider-arrow-button";

export interface PaginationProps {
  /** Active 1-based page index. */
  currentPage: number;
  /** Total number of pages available for the active filter. */
  totalPages: number;
  /** Callback fired when the user switches pages. */
  onPageChange: (page: number) => void;
}

/**
 * Circular previous/next arrows and page number pills.
 */
export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <nav
      aria-label="Reviews pagination"
      className="flex items-center justify-center gap-[12px] sm:gap-[24px]"
    >
      {/* Previous Page Button */}
      <SliderArrowButton
        direction="left"
        size="md"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Previous reviews page"
      />

      {/* Page Numbers */}
      <div className="flex items-center gap-[8px]">
        {pages.map((page) => {
          const isActive = page === currentPage;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "w-[38px] h-[38px] sm:w-[48px] sm:h-[48px] rounded-full flex items-center justify-center font-manrope text-[15px] sm:text-[16px] transition-all duration-200 cursor-pointer",
                isActive
                  ? "bg-blue text-white font-bold leading-[24px] shadow-sm"
                  : "bg-transparent text-blue font-medium leading-[27px] hover:bg-blue/10"
              )}
            >
              {page}
            </button>
          );
        })}
      </div>

      {/* Next Page Button (matches solid blue Figma active next state) */}
      <SliderArrowButton
        direction="right"
        size="md"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Next reviews page"
        className="bg-blue border-blue text-white opacity-100 hover:bg-navy hover:border-navy"
      />
    </nav>
  );
}
