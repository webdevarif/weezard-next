"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { Link } from "@/lib/i18n/routing";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { CASE_STUDIES, type CaseStudyItem } from "../data";
import { CalendarIcon, ExternalArrowIcon } from "./CaseStudyIcons";
import caseStudyPhoto from "../../../assets/case_study/case_study_photo_0.jpg";

/**
 * CaseStudyMobileSlider Component
 *
 * Mobile & Tablet (< lg) responsive view matching Figma node `64749:2444`:
 * - Swipeable Case Study card (border: #D9D9D9, rounded-[8px], p-[16px])
 *   - Header: "Case Study-X" (DM Sans 24/700/32) + Calendar Icon + Date (Manrope 16/400/27)
 *   - 3 Content Blocks (gap: 8px, rounded-[6px], p-[16px]):
 *     1. Problem (#EBF3FF, DM Sans 18/600/27 + Manrope 16/400/27)
 *     2. Solution (#F0F9EC, DM Sans 18/600/27 + Manrope 16/400/27)
 *     3. Result (#305CD8, white DM Sans 18/600/27 + Manrope 16/400/27)
 *   - Pagination dots (12px x 12px, gap: 10px, #305CD8 active / #D9D9D9 inactive)
 * - Showcase Image below card (`h-[320px] rounded-[8px]`, mt-[24px])
 * - Full-width pill CTA button below image (`h-[48px] bg-[#305CD8]`, mt-[24px])
 */
export interface CaseStudyMobileSliderProps {
  items?: CaseStudyItem[];
  cta?: { label: string; href: string };
}

export const CaseStudyMobileSlider: React.FC<CaseStudyMobileSliderProps> = ({
  items = CASE_STUDIES,
  cta = { label: "Read More Case Studies", href: "/portfolio" },
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const totalCount = items.length;
  const currentItem = items[currentIndex] ?? items[0];
  const resolvedPhoto =
    currentItem?.image && currentItem.image !== "/images/case-study-photo.jpg"
      ? currentItem.image
      : caseStudyPhoto;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    const isLeftSwipe = distance > 45;
    const isRightSwipe = distance < -45;

    if (isLeftSwipe) {
      setCurrentIndex((prev) => (prev < totalCount - 1 ? prev + 1 : 0));
    } else if (isRightSwipe) {
      setCurrentIndex((prev) => (prev > 0 ? prev - 1 : totalCount - 1));
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  return (
    <div className="w-full max-w-[430px] mx-auto select-none">
      {/* Slide Card Container (Figma 64749:2378) */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="w-full bg-gradient-to-b from-[#FFFFFF] to-[#F5F7FA] rounded-[8px] p-[16px] border border-solid border-[#D9D9D9] transition-all duration-300"
      >
        {/* Header: Title and Date (Figma 64749:2380) */}
        <div className="flex items-center justify-between gap-3">
          <h3 className="min-w-0 flex-1 max-w-[240px] sm:max-w-[280px] truncate text-[#092856] font-dm-sans font-bold text-[24px] leading-[32px]">
            {currentItem.badgeTitle}
          </h3>
          <div className="flex shrink-0 items-center gap-[8px] whitespace-nowrap text-[#495162] font-manrope text-[16px] leading-[27px] font-normal">
            <CalendarIcon className="w-[18px] h-[18px] text-[#495162] flex-shrink-0" />
            <span>{currentItem.date}</span>
          </div>
        </div>

        {/* 3 Content Blocks (Figma 64749:2385) */}
        <div className="mt-[24px] space-y-[8px]">
          {/* 1. Problem Block */}
          <div className="bg-[#EBF3FF] rounded-[6px] p-[16px] transition-all duration-200">
            <h4 className="text-[#092856] font-dm-sans font-semibold text-[18px] leading-[27px] mb-[4px]">
              {currentItem.problem.title}
            </h4>
            <p className="text-[#495162] font-manrope text-[16px] leading-[27px] font-normal line-clamp-3 min-h-[81px]">
              {currentItem.problem.description}
            </p>
          </div>

          {/* 2. Solution Block */}
          <div className="bg-[#F0F9EC] rounded-[6px] p-[16px] transition-all duration-200">
            <h4 className="text-[#092856] font-dm-sans font-semibold text-[18px] leading-[27px] mb-[4px]">
              {currentItem.solution.title}
            </h4>
            <p className="text-[#495162] font-manrope text-[16px] leading-[27px] font-normal line-clamp-3 min-h-[81px]">
              {currentItem.solution.description}
            </p>
          </div>

          {/* 3. Result Block */}
          <div className="bg-[#305CD8] rounded-[6px] p-[16px] transition-all duration-200">
            <h4 className="text-white font-dm-sans font-semibold text-[18px] leading-[27px] mb-[11px]">
              {currentItem.result.title}
            </h4>
            <p className="text-white font-manrope text-[16px] leading-[27px] font-normal line-clamp-3 min-h-[81px]">
              {currentItem.result.description}
            </p>
          </div>
        </div>

        {/* Bottom Pagination Dots inside the card (Figma 64749:2424) */}
        <div className="mt-[24px] flex items-center justify-center gap-[10px]">
          {items.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Go to Case Study ${idx + 1}`}
              className={`w-[12px] h-[12px] rounded-full transition-colors duration-300 ${
                currentIndex === idx
                  ? "bg-[#305CD8]"
                  : "bg-[#D9D9D9] hover:bg-[#B0B8C8]"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Mobile Showcase Image below card (Figma 64749:2401) */}
      <div className="mt-[24px] w-full h-[320px] rounded-[8px] overflow-hidden relative bg-slate-100">
        {typeof resolvedPhoto === "string" ? (
          <SafeMediaImage
            asset={{ secureUrl: resolvedPhoto, altText: currentItem.imageAlt }}
            alt={currentItem.imageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 390px"
            className="object-cover object-center"
          />
        ) : (
          <Image
            src={resolvedPhoto}
            alt={currentItem.imageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 390px"
            className="object-cover object-center"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#305CD8]/45 via-[#305CD8]/10 to-transparent pointer-events-none"
          aria-hidden="true"
        />
      </div>

      {/* Bottom Pill CTA Button (Figma 64749:2430) */}
      <div className="mt-[24px]">
        <Link
          href={cta.href}
          className="w-full h-[48px] px-[24px] rounded-full bg-[#305CD8] hover:bg-[#2348B8] text-white font-dm-sans font-semibold text-[16px] leading-[20px] inline-flex items-center justify-center gap-[5px] transition-colors duration-300"
        >
          <span>{cta.label}</span>
          <ExternalArrowIcon className="w-[14px] h-[14px] flex-shrink-0" />
        </Link>
      </div>
    </div>
  );
};
