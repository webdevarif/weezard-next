/**
 * Star Rating Component
 *
 * Renders a row of 5 coral-orange stars (#FE724C) matching Figma
 * Star Rating component 64939:4777.
 */

import React, { useId } from "react";

export interface StarRatingProps {
  /** Number of filled stars out of 5 (supports 0.5 half-star steps). */
  rating?: number;
  /** Icon size in pixels (default 20px for cards). */
  size?: number;
}

const STAR_PATH =
  "M9.00458 1.7269L6.73721 6.32412L1.6643 7.0637C0.754574 7.19565 0.38999 8.31718 1.04971 8.95954L4.71985 12.5359L3.8518 17.588C3.69555 18.5012 4.65735 19.1852 5.46291 18.7581L10.0011 16.3727L14.5393 18.7581C15.3449 19.1818 16.3067 18.5012 16.1504 17.588L15.2824 12.5359L18.9525 8.95954C19.6122 8.31718 19.2476 7.19565 18.3379 7.0637L13.265 6.32412L10.9976 1.7269C10.5914 0.90745 9.4143 0.897033 9.00458 1.7269Z";

/**
 * Reusable 5-star review rating indicator with half-star support.
 */
export function StarRating({ rating = 5, size = 20 }: StarRatingProps) {
  const baseId = useId();
  const maxStars = 5;
  const clamped = Math.max(
    0,
    Math.min(maxStars, Number.isFinite(rating) ? rating : maxStars)
  );
  const fullStars = Math.floor(clamped);
  const decimal = clamped - fullStars;
  const hasHalfStar = decimal >= 0.25 && decimal < 0.75;
  const extraFull = decimal >= 0.75 ? 1 : 0;
  const totalFullStars = fullStars + extraFull;
  const formattedRating = Number.isInteger(clamped)
    ? String(clamped)
    : clamped.toFixed(1);

  return (
    <div
      className="flex items-center"
      aria-label={`${formattedRating} out of ${maxStars} stars`}
    >
      {Array.from({ length: maxStars }).map((_, index) => {
        const isFull = index < totalFullStars;
        const isHalf = !isFull && hasHalfStar && index === totalFullStars;
        const clipId = `${baseId}-half-star-${index}`;

        return (
          <svg
            key={index}
            width={size}
            height={size}
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            data-star-state={isFull ? "full" : isHalf ? "half" : "empty"}
          >
            {isHalf ? (
              <>
                <defs>
                  <clipPath id={clipId}>
                    <rect x="0" y="0" width="10" height="20" />
                  </clipPath>
                </defs>
                <path d={STAR_PATH} fill="#E5E7EB" />
                <path
                  d={STAR_PATH}
                  fill="#FE724C"
                  clipPath={`url(#${clipId})`}
                />
              </>
            ) : (
              <path
                d={STAR_PATH}
                fill={isFull ? "#FE724C" : "#E5E7EB"}
              />
            )}
          </svg>
        );
      })}
    </div>
  );
}
