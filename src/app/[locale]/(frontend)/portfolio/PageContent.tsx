/**
 * Portfolio Index Page Content
 *
 * Composes the complete Portfolio Index experience matching Figma frames
 * 65023:4080 and 65047:4306:
 * 1. HeroCarouselSection ("Explore our Collection" + Featured Showcase Carousel)
 * 2. PortfolioGridSection (8 Category Filter Pills + 3x3 Project Grid + Pagination)
 */

"use client";

import React from "react";
import { HeroCarouselSection } from "./sections/hero-carousel";
import { PortfolioGridSection } from "./sections/portfolio-grid";

/**
 * Main client container for the Portfolio Index route.
 */
export function PageContent() {
  return (
    <div className="flex flex-col w-full bg-white">
      {/* 1. Hero Heading & Featured Portfolio Carousel */}
      <HeroCarouselSection />

      {/* 2. Category Filter, 3x3 Project Grid & Pagination */}
      <PortfolioGridSection />
    </div>
  );
}

export default PageContent;
