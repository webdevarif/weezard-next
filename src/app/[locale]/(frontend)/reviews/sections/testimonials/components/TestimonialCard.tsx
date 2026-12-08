"use client";

/**
 * Testimonial Card Component
 *
 * Single client review card matching Figma node 68261:29702 / 68261:29735:
 * - 5-star rating row, Manrope 18px quote, and 50px circular reviewer avatar + info
 * - Layer 4 GSAP tactile 3D tilt hover interaction with cleanup on unmount
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { cn } from "@/lib/utils";
import { animateCardTilt } from "@/lib/animations/gsap";
import { ReviewItem } from "../types";
import { StarRating } from "./StarRating";

/**
 * Extracts up to two uppercase initials from a reviewer name for avatar fallback.
 */
function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface TestimonialCardProps {
  /** Review record to display. */
  review: ReviewItem;
}

/**
 * Individual testimonial card with tactile pointer tilt and hover elevation.
 */
export function TestimonialCard({ review }: TestimonialCardProps) {
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    // Layer 4: Subtle 3D pointer-reactive card tilt
    return animateCardTilt(card, { maxTilt: 4, scale: 1.01 });
  }, []);

  return (
    <article
      ref={cardRef}
      className={cn(
        "review-card bg-white rounded-[10px] py-[24px] px-[20px] sm:py-[30px] sm:px-[35px] flex flex-col gap-[24px] sm:gap-[35px] border border-solid border-[#E1E1E1] transition-all duration-300 hover:border-blue"
      )}
    >
      {/* Rating + Quote */}
      <div className="flex flex-col gap-[12px]">
        <StarRating rating={review.rating} size={20} />
        <p className="font-manrope font-normal text-[16px] sm:text-[18px] leading-[1.5] sm:leading-[27px] text-secondary">
          {review.quote}
        </p>
      </div>

      {/* Reviewer Avatar + Name + Role */}
      <div className="flex items-center gap-[8px]">
        <div className="relative w-[40px] h-[40px] sm:w-[50px] sm:h-[50px] rounded-full overflow-hidden flex-shrink-0 bg-[#EEF2F9]">
          {typeof review.avatar === "string" && review.avatar.trim().length > 0 ? (
            <SafeMediaImage
              asset={{ secureUrl: review.avatar, altText: review.name }}
              alt={review.name}
              fill
              sizes="50px"
              className="object-cover"
            />
          ) : review.avatar && typeof review.avatar === "object" ? (
            <Image
              src={review.avatar}
              alt={review.name}
              fill
              sizes="50px"
              className="object-cover"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center bg-[#EEF2F9] text-navy font-dm-sans font-semibold text-[15px] sm:text-[17px] select-none"
              aria-label={review.name}
            >
              {getInitials(review.name)}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-[4px] min-w-0">
          <h3 className="font-manrope font-bold text-[14px] leading-[20px] sm:text-[16px] sm:leading-[24px] text-navy truncate">
            {review.name}
          </h3>
          <p className="font-manrope font-normal text-[14px] leading-[22px] text-secondary truncate">
            {review.role}
          </p>
        </div>
      </div>
    </article>
  );
}
