"use client";

import React, { useEffect, useRef, useState } from "react";
import type { StaticImageData } from "next/image";
import { gsap } from "@/lib/animations/gsap";
import { TESTIMONIALS, type TestimonialItem } from "./data";
import TestimonialsHeader from "./components/TestimonialsHeader";
import RatingBadgeCard from "./components/RatingBadgeCard";
import TestimonialCard from "./components/TestimonialCard";
import {
  TestimonialArrowButton,
  PaginationDots,
} from "./components/TestimonialControls";
import TestimonialsMobileCarousel from "./components/TestimonialsMobileCarousel";
import TestimonialsBottomCta from "./components/TestimonialsBottomCta";

export interface TestimonialsSectionProps {
  data?: {
    title?: string;
    cta?: { label: string; href: string };
    ratingImage?: StaticImageData | string;
    items?: TestimonialItem[];
  };
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  data,
}) => {
  const items = data?.items && data.items.length > 0 ? data.items : TESTIMONIALS;
  const [currentIndex, setCurrentIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const desktopGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (desktopGridRef.current) {
        gsap.fromTo(
          desktopGridRef.current,
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: desktopGridRef.current,
              start: "top 86%",
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const total = items.length;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : total - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < total - 1 ? prev + 1 : 0));
  };

  // Get the 2 testimonials currently visible on desktop
  const firstCard = items[currentIndex] ?? items[0];
  const secondCard = items[(currentIndex + 1) % total] ?? items[0];

  return (
    <section
      ref={sectionRef}
      className="relative py-14 md:py-24 lg:py-28 bg-[#EEF2F9] overflow-hidden"
    >
      {/* Background Soft Glow Accents */}
      <div
        className="absolute top-1/4 -right-40 w-96 h-96 rounded-full bg-blue-100/50 blur-[130px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-10 -left-40 w-96 h-96 rounded-full bg-indigo-50/60 blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 container mx-auto px-4 max-w-[1360px] 2xl:max-w-[1440px]">
        {/* Section Header */}
        <TestimonialsHeader title={data?.title} cta={data?.cta} />

        {/* Desktop View (3-Card Layout with floating prev/next) */}
        <div
          ref={desktopGridRef}
          className="hidden lg:flex items-stretch gap-6 lg:gap-8 relative"
        >
          {/* 1. Left Accent Card (4.9 Rating Card) */}
          <RatingBadgeCard variant="desktop" image={data?.ratingImage} />

          {/* 2. Right Reviews Carousel Wrapper */}
          <div className="relative flex-1 min-w-0">
            {/* Floating Prev Button (Left) */}
            <div className="absolute -left-7 top-1/2 -translate-y-1/2 z-20">
              <TestimonialArrowButton
                direction="prev"
                onClick={handlePrev}
                ariaLabel="Previous Testimonials"
              />
            </div>

            {/* Testimonials Grid (2 cards visible on desktop) */}
            <div className="grid grid-cols-2 gap-6 lg:gap-8 h-full">
              <div className="h-full">
                <TestimonialCard testimonial={firstCard} />
              </div>
              <div className="h-full">
                <TestimonialCard testimonial={secondCard} />
              </div>
            </div>

            {/* Floating Next Button (Right) */}
            <div className="absolute -right-7 top-1/2 -translate-y-1/2 z-20">
              <TestimonialArrowButton
                direction="next"
                onClick={handleNext}
                ariaLabel="Next Testimonials"
              />
            </div>
          </div>
        </div>

        {/* Desktop Bottom Pagination Dots */}
        <div className="hidden lg:block mt-8">
          <PaginationDots
            total={total}
            currentIndex={currentIndex}
            onSelect={setCurrentIndex}
          />
        </div>

        {/* Mobile View (< lg) */}
        <div className="block lg:hidden space-y-5">
          {/* 1. Horizontal Rating Badge Card */}
          <RatingBadgeCard variant="mobile" image={data?.ratingImage} />

          {/* 2. Horizontal Peek Carousel */}
          <TestimonialsMobileCarousel items={items} />

          {/* 3. Full-Width Bottom CTA Button */}
          <TestimonialsBottomCta cta={data?.cta} />
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;

