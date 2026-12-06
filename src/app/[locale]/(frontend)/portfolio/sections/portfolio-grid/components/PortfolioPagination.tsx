/**
 * PortfolioPagination Component
 *
 * Centered pagination bar matching Figma 65032:4937 / 65047:4403:
 * - 48x48px circular buttons with 16px horizontal gap
 * - Solid Royal Blue (#305CD8) active circle with bold white Manrope numeral
 * - Royal Blue inactive numerals & purple/blue navigation arrows
 */

"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { PortfolioPaginationProps } from "../types";

/**
 * Renders numbered pagination controls with previous/next chevron buttons.
 */
export const PortfolioPagination: React.FC<PortfolioPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const handleSelectPage = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    onPageChange(page);

    if (typeof window !== "undefined") {
      const sectionEl = document.getElementById("portfolio-grid-section");
      if (sectionEl) {
        sectionEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label="Portfolio pagination"
      className="mt-9 sm:mt-12 lg:mt-14 flex items-center justify-center gap-2 sm:gap-4"
    >
      {/* Previous Page Button */}
      <button
        type="button"
        onClick={() => handleSelectPage(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Previous page"
        className={cn(
          "w-10 h-10 sm:w-12 sm:h-12 rounded-full inline-flex items-center justify-center transition-all duration-200 cursor-pointer",
          currentPage === 1
            ? "text-purple/35 cursor-not-allowed"
            : "text-purple hover:bg-purple/10 active:scale-95"
        )}
      >
        <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
      </button>

      {/* Numbered Page Pills */}
      <div className="flex items-center gap-2 sm:gap-4">
        {pages.map((page) => {
          const isActive = page === currentPage;

          return (
            <button
              key={page}
              type="button"
              onClick={() => handleSelectPage(page)}
              aria-current={isActive ? "page" : undefined}
              aria-label={`Page ${page}`}
              className={cn(
                "w-10 h-10 sm:w-12 sm:h-12 rounded-full font-manrope text-[15px] sm:text-[16px] inline-flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2",
                isActive
                  ? "bg-blue text-white font-bold shadow-[0_6px_20px_rgba(48,92,216,0.3)]"
                  : "text-blue font-medium hover:bg-blue/10"
              )}
            >
              {page}
            </button>
          );
        })}
      </div>

      {/* Next Page Button */}
      <button
        type="button"
        onClick={() => handleSelectPage(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Next page"
        className={cn(
          "w-10 h-10 sm:w-12 sm:h-12 rounded-full inline-flex items-center justify-center transition-all duration-200 cursor-pointer",
          currentPage === totalPages
            ? "text-blue/35 cursor-not-allowed"
            : "text-blue hover:bg-blue/10 active:scale-95"
        )}
      >
        <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
      </button>
    </nav>
  );
};
