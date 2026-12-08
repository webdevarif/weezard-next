"use client";

import React, { useRef } from "react";
import { TESTIMONIALS, type TestimonialItem } from "../data";
import TestimonialCard from "./TestimonialCard";

export interface TestimonialsMobileCarouselProps {
  items?: TestimonialItem[];
}

export const TestimonialsMobileCarousel: React.FC<
  TestimonialsMobileCarouselProps
> = ({ items = TESTIMONIALS }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="w-full relative">
      {/* Horizontal Peek Scroll Container */}
      <div
        ref={containerRef}
        className="flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 -mx-4 px-4 no-scrollbar"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {items.map((testimonial, idx) => (
          <div
            key={testimonial.id || idx}
            className="w-[85vw] max-w-[340px] flex-shrink-0 snap-start flex flex-col"
          >
            <TestimonialCard testimonial={testimonial} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TestimonialsMobileCarousel;
