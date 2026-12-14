/**
 * Portfolio Index Page Content
 *
 * Composes the complete Portfolio Index experience matching Figma frames
 * 65023:4080 and 65047:4306:
 * 1. HeroCarouselSection ("Explore our Collection" + Featured Showcase Carousel)
 * 2. PortfolioGridSection (8 Category Filter Pills + 3x3 Project Grid + Pagination)
 */

"use client";

import React, { useMemo } from "react";
import { HeroCarouselSection } from "./sections/hero-carousel";
import { PortfolioGridSection } from "./sections/portfolio-grid";
import { PORTFOLIO_CATEGORIES } from "./sections/portfolio-grid/data";
import { adaptPortfolioSections } from "@/lib/cms/page-adapters";
import { isSectionHidden } from "@/lib/validation/templates";
import type { SeedPortfolioItem } from "@/lib/seed-data";
import type { FeaturedSlide } from "./sections/hero-carousel/types";
import type { PortfolioProject } from "./sections/portfolio-grid/types";

export interface PortfolioPageContentProps {
  sections?: Record<string, unknown>;
  portfolioItems?: SeedPortfolioItem[];
}

/**
 * Merges "All" + core categories + optional CMS categories + distinct published item categories
 * case-insensitively without duplicates.
 */
function buildPortfolioCategories(
  portfolioItems?: SeedPortfolioItem[],
  cmsCategories?: string[]
): string[] | undefined {
  if (portfolioItems === undefined) {
    return cmsCategories;
  }

  const seen = new Set<string>(["all"]);
  const categories: string[] = ["All"];

  const appendUnique = (raw?: string) => {
    const trimmed = raw?.trim();
    if (!trimmed) return;
    const normalized = trimmed.toLowerCase();
    if (seen.has(normalized)) return;
    seen.add(normalized);
    categories.push(trimmed);
  };

  for (const coreCategory of PORTFOLIO_CATEGORIES) {
    appendUnique(coreCategory);
  }

  if (cmsCategories) {
    for (const cmsCategory of cmsCategories) {
      appendUnique(cmsCategory);
    }
  }

  for (const item of portfolioItems) {
    appendUnique(item.category);
  }

  return categories;
}

/**
 * Main client container for the Portfolio Index route.
 */
export function PageContent({
  sections,
  portfolioItems,
}: PortfolioPageContentProps) {
  const cms = adaptPortfolioSections(sections);

  const resolvedSlides: FeaturedSlide[] | undefined = useMemo(() => {
    if (portfolioItems !== undefined) {
      return portfolioItems
        .filter((item) => item.isFeatured)
        .map((item, idx) => ({
          id: item.slug || `featured-${idx}`,
          slug: item.slug,
          title: item.title,
          category: item.category,
          author: item.clientName || "By Weezard Studio",
          image: item.thumbnailUrl,
        }));
    }

    return cms?.featuredSlides.map((slide, idx) => ({
      id: `cms-slide-${idx}`,
      slug: slide.slug,
      title: slide.title,
      category: slide.category,
      author: slide.description || "By Weezard Studio",
      image: slide.image.src,
    }));
  }, [portfolioItems, cms]);

  const resolvedProjects: PortfolioProject[] | undefined = useMemo(() => {
    if (portfolioItems === undefined) {
      return undefined;
    }

    return portfolioItems.map((item) => ({
      id: item.slug,
      slug: item.slug,
      title: item.title,
      category: item.category,
      image: item.thumbnailUrl,
    }));
  }, [portfolioItems]);

  const resolvedCategories = useMemo(
    () => buildPortfolioCategories(portfolioItems, cms?.gridHeader.categories),
    [portfolioItems, cms]
  );

  return (
    <div className="flex flex-col w-full bg-white">
      {/* 1. Hero Heading & Featured Portfolio Carousel */}
      {!isSectionHidden(sections, "hero") && (
        <HeroCarouselSection
          badge={cms?.hero.badge}
          title={cms?.hero.title}
          subtitle={cms?.hero.subtitle}
          slides={resolvedSlides}
        />
      )}

      {/* 2. Category Filter, 2-Column Project Grid & Pagination */}
      {!isSectionHidden(sections, "gridHeader") && (
        <PortfolioGridSection
          title={cms?.gridHeader.title}
          categories={resolvedCategories}
          projects={resolvedProjects}
        />
      )}
    </div>
  );
}

export default PageContent;
