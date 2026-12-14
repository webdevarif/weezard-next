/**
 * ComparisonIcons Component
 *
 * Crisp, reusable SVG icons for the Comparison Table header and cells
 * (yellow thunderbolt, Starter star badge, Growth/Growth+ clover badge,
 * blue check mark, and red close mark).
 */

import React from "react";

/**
 * Yellow thunderbolt icon used beside the "Features" column title.
 */
export function ThunderboltIcon() {
  return (
    <svg
      width="20"
      height="32"
      viewBox="0 0 20 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-[16px] h-[26px] sm:w-[19px] sm:h-[32px] shrink-0"
    >
      <path
        d="M11.667 0L0.666992 17.6H9.99999L8.33366 32L19.3337 14.4H9.99999L11.667 0Z"
        fill="#EAD53F"
      />
    </svg>
  );
}

/**
 * Circular Starter tier badge icon (4-point star on radial blue gradient).
 */
export function StarterPlanBadgeIcon() {
  return (
    <svg
      width="35"
      height="35"
      viewBox="0 0 35 35"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-[30px] h-[30px] sm:w-[35px] sm:h-[35px] shrink-0"
    >
      <rect
        x="0.625"
        y="0.625"
        width="33.75"
        height="33.75"
        rx="16.875"
        fill="url(#starter_badge_grad)"
        stroke="#0F9BFB"
        strokeOpacity="0.1"
        strokeWidth="1.25"
      />
      <path
        d="M17.5 8C17.64 13.08 21.72 17.16 26.8 17.3C21.72 17.44 17.64 21.52 17.5 26.6C17.36 21.52 13.28 17.44 8.2 17.3C13.28 17.16 17.36 13.08 17.5 8Z"
        fill="white"
      />
      <defs>
        <radialGradient
          id="starter_badge_grad"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(17.5 26) rotate(90) scale(20)"
        >
          <stop stopColor="#305CD8" />
          <stop offset="1" stopColor="#1AADFE" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/**
 * Circular Growth / Growth+ tier badge icon (4-petal clover on radial blue gradient).
 */
export function CloverPlanBadgeIcon() {
  return (
    <svg
      width="35"
      height="35"
      viewBox="0 0 35 35"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-[30px] h-[30px] sm:w-[35px] sm:h-[35px] shrink-0"
    >
      <rect
        x="0.625"
        y="0.625"
        width="33.75"
        height="33.75"
        rx="16.875"
        fill="url(#clover_badge_grad)"
        stroke="#0F9BFB"
        strokeOpacity="0.1"
        strokeWidth="1.25"
      />
      <circle cx="17.5" cy="11.5" r="2.8" fill="white" />
      <circle cx="17.5" cy="23.5" r="2.8" fill="white" />
      <circle cx="11.5" cy="17.5" r="2.8" fill="white" />
      <circle cx="23.5" cy="17.5" r="2.8" fill="white" />
      <circle cx="17.5" cy="17.5" r="2.2" fill="white" />
      <defs>
        <radialGradient
          id="clover_badge_grad"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(17.5 26) rotate(90) scale(20)"
        >
          <stop stopColor="#305CD8" />
          <stop offset="1" stopColor="#1AADFE" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/**
 * Checkmark SVG icon used in comparison cells (`#305CD8` default or `#EAD53F`).
 */
export function MatrixCheckIcon({ color = "#305CD8" }: { color?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Included"
      className="w-[22px] h-[22px] sm:w-[24px] sm:h-[24px] mx-auto"
    >
      <path
        d="M20.5 6.8L9.6 17.7L3.5 11.6L5.4 9.7L9.6 13.9L18.6 4.9L20.5 6.8Z"
        fill={color}
      />
    </svg>
  );
}

/**
 * Red cross/close SVG icon used in comparison cells (`#F44336`).
 */
export function MatrixCrossIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Not included"
      className="w-[20px] h-[20px] sm:w-[22px] sm:h-[22px] mx-auto"
    >
      <path
        d="M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7A1 1 0 1 0 5.7 7.11L10.59 12 5.7 16.89a1 1 0 1 0 1.41 1.41L12 13.41l4.89 4.89a1 1 0 0 0 1.41-1.41L13.41 12l4.89-4.89a1 1 0 0 0 0-1.4z"
        fill="#F44336"
      />
    </svg>
  );
}
