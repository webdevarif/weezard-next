/**
 * CategoryFilterBar Component
 *
 * Renders the centered row of 8 portfolio category filter pills matching Figma 65047:4337:
 * - Active pill: Linear blue-to-purple gradient (#305CD8 -> #903DD1) with white text
 * - Inactive pills: Soft cool-gray (#F2F4F9) surface with slate (#495162) text
 */

"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CategoryFilterBarProps } from "../types";

/**
 * Displays interactive category filter pills for narrowing the portfolio grid.
 */
export const CategoryFilterBar: React.FC<CategoryFilterBarProps> = ({
  categories,
  activeCategory,
  onSelectCategory,
}) => {
  return (
    <div
      role="tablist"
      aria-label="Filter portfolio projects by category"
      className="flex flex-wrap items-center justify-start lg:justify-center gap-[6px] sm:gap-4 mb-6 sm:mb-9 lg:mb-10"
    >
      {categories.map((category) => {
        const isActive =
          activeCategory.trim().toLowerCase() === category.trim().toLowerCase();

        return (
          <motion.button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory(category)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 450, damping: 28 }}
            className={cn(
              "inline-flex items-center justify-center h-[39px] sm:h-[47px] px-2.5 sm:px-5 rounded-full font-manrope sm:font-dm-sans font-medium sm:font-semibold text-[16px] sm:text-[18px] leading-[27px] tracking-[-0.01em] sm:tracking-normal whitespace-nowrap cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2",
              isActive
                ? "bg-[linear-gradient(129.49deg,#305CD8_7.87%,#903DD1_146.55%)] text-white shadow-[0_8px_24px_rgba(48,92,216,0.28)] min-w-[88px] sm:min-w-[92px]"
                : "bg-[#F2F4F9] text-secondary hover:bg-[#E4E9F5] hover:text-navy"
            )}
          >
            {category}
          </motion.button>
        );
      })}
    </div>
  );
};
