"use client";

import React, { useRef, useState } from "react";
import { Link } from "@/lib/i18n/routing";
import { ProcessItemData } from "./ProcessCard";
import { ProcessCardIcon } from "./ProcessCardIcon";

interface ProcessMobileCarouselProps {
  items: ProcessItemData[];
}

/**
 * ProcessMobileCarousel Component
 *
 * Mobile-only (< lg) horizontal snap-scroll carousel matching Figma node `64946:5898`:
 * - 308px x 375px vertical cards (`bg-[#305CD8] rounded-[8px] py-[40px] px-[20px]`)
 * - 70px x 70px icon container (`bg-white/15 rounded-[8px]`)
 * - Title: DM Sans 24/400/32 (#FFFFFF) + Subtitle: Manrope 16/400/27 (#FFFFFF)
 * - Bottom "Learn More" pill (`w-[113px] h-[38px] bg-white/10 rounded-full`)
 * - Centered 12px pagination dots below (`gap-[10px]`, `#305CD8` active / `#D9D9D9` inactive)
 */
export const ProcessMobileCarousel: React.FC<ProcessMobileCarouselProps> = ({
  items,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    // Card width (308px) + gap (12px) = 320px step
    const index = Math.round(track.scrollLeft / 320);
    setActiveIndex(Math.min(Math.max(index, 0), items.length - 1));
  };

  const scrollToCard = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: index * 320, behavior: "smooth" });
    setActiveIndex(index);
  };

  return (
    <div className="block lg:hidden w-full">
      {/* Horizontal Snap-Scroll Track (Figma 64944:5862) */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex gap-[12px] overflow-x-auto px-4 -mx-4 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="w-[308px] min-h-[375px] shrink-0 snap-start rounded-[8px] bg-[#305CD8] py-[40px] px-[20px] flex flex-col justify-between gap-[38px]"
          >
            {/* Top: 70x70 Icon Box */}
            <div className="flex-shrink-0">
              <ProcessCardIcon iconType={item.iconType} />
            </div>

            {/* Middle: Title & Subtitle */}
            <div className="flex flex-col gap-[6px]">
              <h3 className="font-dm-sans font-normal text-[24px] leading-[32px] text-white">
                {item.title}
              </h3>
              <p className="font-manrope font-normal text-[16px] leading-[27px] text-white">
                {item.subtitle}
              </p>
            </div>

            {/* Bottom: Learn More Pill */}
            <div>
              <Link
                href={item.href || "/contact-us"}
                className="inline-flex items-center justify-center w-[113px] h-[38px] rounded-full bg-white/10 hover:bg-white text-white hover:text-[#092856] font-manrope font-normal text-[14px] leading-[22px] transition-colors duration-300"
              >
                {item.ctaText || "Learn More"}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Dots (Figma 64946:5891) */}
      <div className="flex items-center justify-center gap-[10px] mt-[24px]">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => scrollToCard(idx)}
            aria-label={`Go to service ${idx + 1}`}
            className={`w-[12px] h-[12px] rounded-full transition-colors duration-300 ${
              activeIndex === idx
                ? "bg-[#305CD8]"
                : "bg-[#D9D9D9] hover:bg-[#B0B8C8]"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default ProcessMobileCarousel;
