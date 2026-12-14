/**
 * Testimonial Category Tabs Component
 *
 * Horizontal pill tab switcher filtering client reviews by service line:
 * All, Website Design, Web Development, and Digital Marketing.
 */

import React from "react";
import { cn } from "@/lib/utils";

export interface CategoryTabsProps {
  /** Available category options. */
  categories: string[];
  /** Currently selected category filter. */
  activeCategory: string;
  /** Callback fired when a user selects a category tab. */
  onSelectCategory: (category: string) => void;
}

/**
 * Interactive filter pill group matching Figma node 68261:30323.
 */
export function CategoryTabs({
  categories,
  activeCategory,
  onSelectCategory,
}: CategoryTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter reviews by service category"
      className="flex w-full items-center justify-start sm:justify-center gap-[16px] overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {categories.map((category) => {
        const isAll = category.trim().toLowerCase() === "all";
        const isActive =
          category.trim().toLowerCase() === activeCategory.trim().toLowerCase();
        const label = isAll ? "All Reviews" : category;
        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory(isAll ? "All" : category)}
            className={cn(
              "h-[47px] rounded-full font-dm-sans font-semibold text-[18px] leading-[27px] whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer select-none",
              isAll ? "min-w-[92px] px-[12px] sm:px-[20px]" : "px-[12px] sm:px-[20px]",
              isActive
                ? "bg-[linear-gradient(135deg,#305CD8_0%,#903DD1_100%)] text-white shadow-[0_8px_24px_rgba(48,92,216,0.22)]"
                : "bg-[#F2F4F9] text-secondary hover:bg-[#E6EAF4] hover:text-navy"
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
