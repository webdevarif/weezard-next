/**
 * HeroCarouselSection Component
 *
 * Orchestrates the Portfolio Index Hero & Featured Carousel section:
 * - Soft ambient gradient top backdrop matching Figma Rectangle 8910 (1920x800)
 * - "Explore our Collection" GSAP-revealed heading (65025:4502)
 * - Interactive Featured Portfolio Carousel (65032:4956 / 65047:4325)
 * - External desktop navigation arrows (-left/right on 2xl, inset on smaller viewports)
 * - Smooth Framer Motion slide transitions and indicator dots
 */

"use client";

import React, { useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FEATURED_SLIDES } from "./data";
import { HeroHeading } from "./components/HeroHeading";
import { CarouselNavButton } from "./components/CarouselNavButton";
import { FeaturedSlideCard } from "./components/FeaturedSlideCard";
import type { FeaturedSlide } from "./types";

export interface HeroCarouselSectionProps {
  badge?: string;
  title?: string;
  subtitle?: string;
  slides?: FeaturedSlide[];
}

/**
 * Renders the top Hero Banner and interactive Featured Project Carousel.
 */
export const HeroCarouselSection: React.FC<HeroCarouselSectionProps> = ({
  badge,
  title = "Explore our Collection",
  subtitle,
  slides,
}) => {
  const resolvedSlides = slides === undefined ? FEATURED_SLIDES : slides;
  const [activeIndex, setActiveIndex] = useState(0);
  const totalSlides = resolvedSlides.length;

  const handlePrev = useCallback(() => {
    if (totalSlides === 0) return;
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const handleNext = useCallback(() => {
    if (totalSlides === 0) return;
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const currentSlide =
    totalSlides > 0 ? resolvedSlides[activeIndex % totalSlides] : undefined;

  return (
    <section
      aria-label="Featured portfolio collection"
      className="relative w-full overflow-hidden pt-10 sm:pt-16 lg:pt-[90px] pb-6 sm:pb-8"
    >
      {/* Ambient Top Gradient Backdrop matching Figma Rectangle 8910 (800px high) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] sm:h-[680px] lg:h-[800px] z-0"
        style={{
          background: [
            "radial-gradient(60% 70% at 15% 10%, rgba(119, 190, 254, 0.38) 0%, rgba(149, 119, 254, 0) 70%)",
            "radial-gradient(55% 65% at 85% 5%, rgba(0, 104, 255, 0.28) 0%, rgba(0, 104, 255, 0) 70%)",
            "linear-gradient(180deg, #FFFFFF 0%, #F5F7FA 100%)",
          ].join(", "),
        }}
      />

      {/* Main 1320px Centered Content Container (extra md/xl side padding keeps external arrows unclipped) */}
      <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 md:px-[76px] xl:px-[92px] 2xl:px-0">
        {badge && (
          <span className="mb-3 inline-flex rounded-full bg-blue/10 px-4 py-1 font-dm-sans text-[13px] font-semibold uppercase tracking-wide text-blue">
            {badge}
          </span>
        )}
        {/* Page Headline */}
        <HeroHeading title={title} />
        {subtitle && (
          <p className="font-manrope text-[16px] sm:text-[18px] text-secondary max-w-[760px] -mt-4 mb-6 sm:mb-8">
            {subtitle}
          </p>
        )}

        {/* Featured Carousel Wrapper with Side Arrow Controls (omitted when 0 featured slides) */}
        {currentSlide && (
          <div className="relative">
            {/* Slide Viewport */}
            <div className="relative w-full rounded-[16px] overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentSlide.id}
                  initial={{ opacity: 0, scale: 0.99 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.99 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <FeaturedSlideCard slide={currentSlide} />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Left & Right Navigation Arrows — positioned outside the slide card on md+ */}
            {totalSlides > 1 && (
              <>
                <div className="hidden md:block">
                  <CarouselNavButton
                    direction="prev"
                    variant="outline"
                    onClick={handlePrev}
                    ariaLabel="Previous featured project"
                    className="absolute top-1/2 -translate-y-1/2 md:-left-[64px] xl:-left-[78px] 2xl:-left-[86px] z-20"
                  />
                  <CarouselNavButton
                    direction="next"
                    variant="outline"
                    onClick={handleNext}
                    ariaLabel="Next featured project"
                    className="absolute top-1/2 -translate-y-1/2 md:-right-[64px] xl:-right-[78px] 2xl:-right-[86px] z-20"
                  />
                </div>

                {/* Mobile Controls (Centered arrows, no dots per Figma 65032:4956 & 65033:7505) */}
                <div className="mt-5 flex md:hidden items-center justify-center gap-3">
                  <CarouselNavButton
                    direction="prev"
                    variant="outline"
                    onClick={handlePrev}
                    ariaLabel="Previous featured project"
                  />
                  <CarouselNavButton
                    direction="next"
                    variant="outline"
                    onClick={handleNext}
                    ariaLabel="Next featured project"
                  />
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default HeroCarouselSection;
