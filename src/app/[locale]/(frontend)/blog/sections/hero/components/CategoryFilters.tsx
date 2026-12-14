/**
 * CategoryFilters Component for Blog Page
 * Renders the 8 category filter badges:
 * - Active: Royal Blue (#305CD8)
 * - Inactive: bg-white/20 with backdrop-blur-md
 * Supports category selection and interactive toggle.
 */

"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/animations/framer";
import { cn } from "@/lib/utils";

export const DEFAULT_BLOG_CATEGORIES = [
  "Latest Blog",
  "AI",
  "Branding",
  "Web Design",
  "Marketing",
  "Design Principle",
  "Development",
  "Design Trend",
] as const;

interface CategoryFiltersProps {
  activeCategory?: string;
  onSelectCategory?: (category: string) => void;
  categories?: string[];
}

export const CategoryFilters: React.FC<CategoryFiltersProps> = ({
  activeCategory: externalCategory,
  onSelectCategory,
  categories,
}) => {
  const [internalCategory, setInternalCategory] = useState<string>("Latest Blog");
  const selected = externalCategory ?? internalCategory;
  const resolvedCategories =
    categories && categories.length > 0 ? categories : DEFAULT_BLOG_CATEGORIES;

  const handleSelect = (category: string) => {
    setInternalCategory(category);
    if (onSelectCategory) {
      onSelectCategory(category);
    }
  };

  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      /* Responsive layout: left-aligned (justify-start) on mobile per Figma specification, centered on tablet/desktop */
      className="mt-7 sm:mt-9 flex flex-wrap items-center justify-start sm:justify-center gap-2 sm:gap-2.5 lg:gap-3 w-full max-w-[1014px] mx-auto"
    >
      {resolvedCategories.map((cat) => {
        const isActive =
          selected.trim().toLowerCase() === cat.trim().toLowerCase();
        return (
          <button
            key={cat}
            type="button"
            onClick={() => handleSelect(cat)}
            /* Responsive pill: compact h-[36px] and px-3 on mobile to fit 3-line rhythm cleanly, h-[47px] px-5 on desktop */
            className={cn(
              "h-[36px] sm:h-[47px] px-3 sm:px-5 rounded-[8px] font-dm-sans font-medium text-[12.5px] sm:text-[14.5px] transition-all duration-200 active:scale-95 cursor-pointer whitespace-nowrap",
              isActive
                ? "bg-[#305CD8] text-white shadow-sm border border-[#305CD8]"
                : "bg-white/20 hover:bg-white/30 backdrop-blur-md text-white border border-white/10"
            )}
          >
            {cat}
          </button>
        );
      })}
    </motion.div>
  );
};

export default CategoryFilters;

