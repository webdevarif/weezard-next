/**
 * PortfolioGridSection Component
 *
 * Orchestrates the Category Filter Bar, 3x3 Responsive Portfolio Grid, and Pagination:
 * - Centered 8-category pill bar (matching Figma 65047:4337)
 * - 3-column desktop / 2-column tablet / 1-column mobile card grid (matching Figma 65074:6681)
 * - GSAP Layer 2 staggered grid entrance (animateStagger) with gsap.context() cleanup
 * - Dynamic category filtering and 9-per-page pagination
 */

"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { animateStagger, gsap } from "@/lib/animations/gsap";
import { PORTFOLIO_CATEGORIES, PORTFOLIO_PROJECTS } from "./data";
import { CategoryFilterBar } from "./components/CategoryFilterBar";
import { PortfolioCard } from "./components/PortfolioCard";
import { PortfolioPagination } from "./components/PortfolioPagination";
import type { PortfolioProject } from "./types";

const ITEMS_PER_PAGE = 8;

export interface PortfolioGridSectionProps {
  title?: string;
  categories?: string[];
  projects?: PortfolioProject[];
}

/**
 * Renders the filterable, paginated portfolio showcase grid.
 */
export const PortfolioGridSection: React.FC<PortfolioGridSectionProps> = ({
  title,
  categories,
  projects,
}) => {
  const resolvedCategories =
    categories && categories.length > 0 ? categories : PORTFOLIO_CATEGORIES;
  const resolvedProjects =
    projects !== undefined ? projects : PORTFOLIO_PROJECTS;
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const gridRef = useRef<HTMLDivElement>(null);

  // Filter projects by active category case-insensitively
  const filteredProjects = useMemo(() => {
    const normalizedActive = activeCategory.trim().toLowerCase();
    if (!normalizedActive || normalizedActive === "all") {
      return resolvedProjects;
    }
    return resolvedProjects.filter(
      (project) => project.category.trim().toLowerCase() === normalizedActive
    );
  }, [activeCategory, resolvedProjects]);

  // Compute pagination slice
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProjects.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProjects = useMemo(() => {
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredProjects.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProjects, safePage]);

  const handleSelectCategory = (category: string) => {
    setActiveCategory(category);
    setCurrentPage(1);
  };

  // Run GSAP stagger reveal whenever visible cards change, with gsap.context cleanup
  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      animateStagger(gridEl, ".portfolio-card-item", {
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
      });
    }, gridRef);

    return () => ctx.revert();
  }, [activeCategory, safePage]);

  return (
    <section
      id="portfolio-grid-section"
      aria-label="Portfolio project directory"
      className="w-full pt-12 sm:pt-16 lg:pt-[76px] pb-16 sm:pb-20 lg:pb-[120px] bg-white"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 2xl:px-0">
        {title && (
          <h2 className="font-dm-sans font-bold text-[28px] sm:text-[34px] lg:text-[40px] text-navy text-left lg:text-center mb-6 sm:mb-8">
            {title}
          </h2>
        )}
        {/* Category Filter Pills */}
        <CategoryFilterBar
          categories={resolvedCategories}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
        />

        {/* Responsive 2-Column Portfolio Card Grid (Figma 65032:4935) */}
        {paginatedProjects.length > 0 ? (
          <div
            ref={gridRef}
            className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 lg:gap-x-[40px] lg:gap-y-[30px]"
          >
            {paginatedProjects.map((project) => (
              <PortfolioCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-[540px] rounded-[16px] border border-[#E5E9F5] bg-[#F8FAFF] p-8 text-center">
            <h3 className="font-dm-sans font-bold text-[20px] text-navy mb-2">
              No projects found
            </h3>
            <p className="font-manrope text-[15px] text-secondary">
              {resolvedProjects.length === 0
                ? "There are currently no published portfolio items."
                : `There are currently no portfolio items in \u201C${activeCategory}\u201D.`}
            </p>
          </div>
        )}

        {/* Pagination Controls */}
        <PortfolioPagination
          currentPage={safePage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </section>
  );
};

export default PortfolioGridSection;
