/**
 * Features / Why Choose Us Section
 *
 * 100% Figma Pixel-Perfect Implementation:
 * - Desktop: 6 horizontal feature cards (2 columns x 3 rows) with instant pure-CSS hover
 * - Mobile: Frame 1686558303 - horizontal snap-scroll slider with 320x250px cards,
 *   3-line expandable paragraph with "See More", and 12px circular pagination indicator dots.
 */

"use client";

import React, { useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { FeaturesBackground } from "./components/FeaturesBackground";
import { FeaturesHeader } from "./components/FeaturesHeader";
import { FeatureMobileCard } from "./components/FeatureMobileCard";
import { FeaturesPaginationDots } from "./components/FeaturesPaginationDots";

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  icon: StaticImageData | string;
  isHovered?: boolean;
}

export interface FeaturesSectionProps {
  data: {
    header: {
      title: string;
      subtitle: string;
    };
    items: FeatureItem[];
  };
}

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({ data }) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const defaultActiveId =
    data.items.find((item) => item.isHovered)?.id ?? data.items[0]?.id ?? null;
  const [activeCardId, setActiveCardId] = useState<string | null>(defaultActiveId);

  // Sync scroll position with active dot
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft } = scrollContainerRef.current;
    const cardWidthWithGap = 320 + 16; // 320px width + 16px gap
    const index = Math.round(scrollLeft / cardWidthWithGap);
    setActiveSlide(Math.min(Math.max(0, index), data.items.length - 1));
  };

  const scrollToSlide = (index: number) => {
    if (!scrollContainerRef.current) return;
    const cardWidthWithGap = 320 + 16;
    scrollContainerRef.current.scrollTo({
      left: index * cardWidthWithGap,
      behavior: "smooth",
    });
    setActiveSlide(index);
  };

  return (
    <section className="relative overflow-hidden py-12 sm:py-20 lg:py-24 bg-transparent select-none">
      {/* Background Ambient Glow & Light Accents */}
      <FeaturesBackground />

      <div className="max-w-[1400px] 2xl:max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 2xl:px-0">
        {/* Section Header with Expandable Paragraph */}
        <FeaturesHeader
          title={data.header.title}
          subtitle={data.header.subtitle}
        />

        {/* --- MOBILE VIEW: Horizontal Snap Slider (< md) --- */}
        <div className="block md:hidden w-full">
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex items-center gap-[16px] overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar px-2 pb-2"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {data.items.map((item) => (
              <FeatureMobileCard
                key={`mobile-${item.id}`}
                id={item.id}
                title={item.title}
                description={item.description}
                icon={item.icon}
              />
            ))}
          </div>

          {/* Pagination Indicator Dots */}
          <FeaturesPaginationDots
            total={data.items.length}
            activeIndex={activeSlide}
            onSelect={scrollToSlide}
          />
        </div>

        {/* --- DESKTOP VIEW: 2-Column Grid (>= md) --- */}
        <div
          className="hidden md:grid md:grid-cols-2 gap-[20px]"
          onMouseLeave={() => setActiveCardId(defaultActiveId)}
        >
          {data.items.map((item) => {
            const isActive = activeCardId === item.id;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setActiveCardId(item.id)}
                className={`group relative p-[1px] rounded-[12px] min-h-[132px] cursor-pointer transition-all duration-300 ease-out will-change-transform ${
                  isActive
                    ? "bg-[#305CD8] shadow-[0_8px_40px_rgba(0,87,255,0.2)]"
                    : "bg-gradient-to-r from-[#305CD8] to-[#903DD1]"
                }`}
              >
                {/* Inner Card Container */}
                <div
                  className={`w-full h-full flex items-center gap-4 p-[20px] rounded-[11px] transition-colors duration-300 ease-out ${
                    isActive
                      ? "bg-[#305CD8] text-white"
                      : "bg-white text-[#092856]"
                  }`}
                >
                  {/* Left Illustrated 3D Icon */}
                  <div
                    className={`flex-shrink-0 w-[64px] h-[64px] lg:w-[75px] lg:h-[75px] flex items-center justify-center transition-transform duration-300 ease-out ${
                      isActive ? "scale-105" : ""
                    }`}
                  >
                    {typeof item.icon === "string" ? (
                      <SafeMediaImage
                        asset={{ secureUrl: item.icon, altText: item.title }}
                        alt={item.title}
                        width={75}
                        height={75}
                        className="object-contain w-full h-full"
                      />
                    ) : (
                      <Image
                        src={item.icon}
                        alt={item.title}
                        width={75}
                        height={75}
                        className="object-contain w-full h-full"
                      />
                    )}
                  </div>

                  {/* Right Content */}
                  <div className="flex-1 min-w-0">
                    <h3
                      className={`text-[20px] lg:text-[24px] lg:leading-[32px] font-bold font-dm-sans mb-[6px] transition-colors duration-300 ${
                        isActive ? "text-white" : "text-[#092856]"
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p
                      className={`text-[15px] lg:text-[18px] lg:leading-[27px] font-manrope transition-colors duration-300 ${
                        isActive ? "text-white" : "text-[#495162]"
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
