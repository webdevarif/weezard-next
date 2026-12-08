"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { TestimonialItem } from "../data/testimonialsData";
import { animateCardTilt } from "@/lib/animations/gsap";

interface TestimonialCardProps {
  item: TestimonialItem;
}

/**
 * StarRating Component
 *
 * 5 Stars with #FE724C color matching Figma specs
 */
const StarRating: React.FC<{ rating: number }> = ({ rating = 5 }) => (
  <div className="flex items-center gap-[2px]">
    {Array.from({ length: rating }).map((_, i) => (
      <svg
        key={i}
        className="w-5 h-5 text-[#FE724C] fill-current flex-shrink-0"
        viewBox="0 0 20 20"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))}
  </div>
);

/**
 * TestimonialCard Component
 *
 * Strict Figma Pixel-Perfect Card Specs:
 * - Width: 410px, border-radius: 10px, background: #FFFFFF
 * - Normal Cards: border: 1px solid #E1E1E1
 * - Featured Center Card (isFeatured): border: none, shadow: 0px 10px 80px rgba(30, 96, 221, 0.1)
 * - Padding: 30px 35px
 * - Stars: 5x 20px #FE724C
 * - Tagline / Content: 18px Manrope Regular, line-height 27px, color #495162
 * - Profile: 50x50 Avatar circle, Name: 16px Manrope Bold #092856, Role: 14px Manrope Regular #495162
 * - Tactile 3D hover tilt via GSAP `animateCardTilt`
 */
export const TestimonialCard: React.FC<TestimonialCardProps> = ({ item }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;
    return animateCardTilt(cardRef.current, { maxTilt: 3.5, scale: 1.01 });
  }, []);

  return (
    <div
      ref={cardRef}
      className="w-full max-w-[410px] rounded-[10px] bg-white py-[30px] px-[24px] sm:p-[30px_35px] flex flex-col justify-between gap-[24px] lg:gap-0 border border-solid border-[#E1E1E1] shadow-none transition-all duration-300 cursor-pointer hover:border-transparent hover:shadow-[0px_10px_80px_rgba(30,96,221,0.12)]"
    >
      <div className="flex flex-col gap-[12px] lg:gap-[25px]">
        {/* Star Rating */}
        <StarRating rating={item.rating || 5} />

        {/* Testimonial Quote */}
        <p className="font-manrope font-normal text-[16px] sm:text-[18px] leading-[27px] text-[#495162] break-words">
          {item.content}
        </p>
      </div>

      {/* Author Profile */}
      <div className="flex items-center gap-[8px] lg:gap-[12px] lg:pt-8 mt-auto">
        <div className="relative w-[40px] h-[40px] lg:w-[50px] lg:h-[50px] rounded-full overflow-hidden flex-shrink-0 bg-[#E8EDF5]">
          {typeof item.author.avatar === "string" ? (
            <SafeMediaImage
              asset={{
                secureUrl: item.author.avatar,
                altText: item.author.name,
              }}
              alt={item.author.name}
              fill
              sizes="50px"
              className="object-cover object-center"
            />
          ) : (
            <Image
              src={item.author.avatar}
              alt={item.author.name}
              fill
              sizes="50px"
              className="object-cover object-center"
            />
          )}
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="font-manrope font-bold text-[14px] leading-[20px] lg:text-[16px] lg:leading-[24px] text-[#092856] truncate">
            {item.author.name}
          </span>
          <span className="font-manrope font-normal text-[14px] leading-[22px] text-[#495162] truncate">
            {item.author.role}
          </span>
        </div>
      </div>
    </div>
  );
};

export default TestimonialCard;
