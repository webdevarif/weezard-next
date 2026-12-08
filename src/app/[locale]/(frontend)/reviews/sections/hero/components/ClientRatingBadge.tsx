/**
 * Client Rating Badge Component
 *
 * Frosted-glass floating badge displayed over the Reviews hero portrait,
 * showcasing an overlapping client avatar stack, a "2k+" gradient counter,
 * 5-star rating icons, and the "4.9/5 From 2K+ Clients" summary label.
 */

import React from "react";
import Image, { type StaticImageData } from "next/image";
import Avatar1 from "../assets/avatar-1.png";
import Avatar2 from "../assets/avatar-2.png";
import Avatar3 from "../assets/avatar-3.png";
import Avatar4 from "../assets/avatar-4.png";
import SafeMediaImage from "@/components/media/SafeMediaImage";

const CLIENT_AVATARS: { src: StaticImageData | string; alt: string }[] = [
  { src: Avatar1, alt: "Weezard client portrait 1" },
  { src: Avatar2, alt: "Weezard client portrait 2" },
  { src: Avatar3, alt: "Weezard client portrait 3" },
  { src: Avatar4, alt: "Weezard client portrait 4" },
];

export interface ClientRatingBadgeProps {
  /** Optional ref for GSAP floating / parallax animation. */
  badgeRef?: React.RefObject<HTMLDivElement | null>;
  avatars?: { src: string; alt?: string }[];
}

/**
 * Floating glassmorphism client rating card in the Reviews Hero.
 */
export function ClientRatingBadge({ badgeRef, avatars }: ClientRatingBadgeProps) {
  const resolvedAvatars =
    avatars && avatars.length > 0
      ? avatars.slice(0, 4).map((a, idx) => ({
          src: a.src,
          alt: a.alt || `Weezard client portrait ${idx + 1}`,
        }))
      : CLIENT_AVATARS;

  return (
    <div
      ref={badgeRef}
      className="w-[196px] sm:w-[280px] rounded-[10px] sm:rounded-[12px] p-[12px] sm:p-[20px] bg-white/[0.03] backdrop-blur-[10px] border border-white/85 shadow-[0_0_18px_rgba(0,0,0,0.1)] flex flex-col items-center gap-[8px] sm:gap-[12px]"
    >
      {/* Overlapping Avatar Stack + 2k+ Gradient Circle (Figma 68297:36629) */}
      <div className="flex items-center justify-center">
        <div className="flex items-center -space-x-[15px] sm:-space-x-[25px]">
          {resolvedAvatars.map((avatar, index) => (
            <div
              key={index}
              className="relative w-[38px] h-[38px] sm:w-[64px] sm:h-[64px] rounded-full p-[2.5px] sm:p-[3.5px] bg-white/25 backdrop-blur-[6px] flex-shrink-0"
            >
              <div className="relative w-full h-full rounded-full overflow-hidden">
                {typeof avatar.src === "string" ? (
                  <SafeMediaImage
                    asset={{ secureUrl: avatar.src, altText: avatar.alt }}
                    alt={avatar.alt}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                ) : (
                  <Image
                    src={avatar.src}
                    alt={avatar.alt}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                )}
              </div>
            </div>
          ))}

          {/* 2k+ Brand Gradient Pill Circle */}
          <div className="relative z-10 w-[38px] h-[38px] sm:w-[64px] sm:h-[64px] rounded-full p-[2.5px] sm:p-[3.5px] bg-white/25 backdrop-blur-[6px] flex-shrink-0">
            <div className="w-full h-full rounded-full bg-[linear-gradient(135deg,#305CD8_0%,#903DD1_100%)] flex items-center justify-center shadow-sm">
              <span className="font-manrope font-bold text-[11px] sm:text-[18px] leading-[16px] sm:leading-[27px] tracking-[-0.01em] text-white">
                2k+
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Star Rating & Client Summary */}
      <div className="flex items-center justify-center gap-[5px] sm:gap-[10px]">
        <div className="flex items-center" aria-label="5 out of 5 stars">
          {Array.from({ length: 5 }).map((_, index) => (
            <svg
              key={index}
              className="w-[10px] h-[10px] sm:w-[16px] sm:h-[16px]"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M7.20366 1.38152L5.38977 5.05929L1.33144 5.65096C0.603659 5.75652 0.311992 6.65374 0.83977 7.16763L3.77588 10.0287L3.08144 14.0704C2.95644 14.801 3.72588 15.3482 4.37033 15.0065L8.00088 13.0982L11.6314 15.0065C12.2759 15.3454 13.0453 14.801 12.9203 14.0704L12.2259 10.0287L15.162 7.16763C15.6898 6.65374 15.3981 5.75652 14.6703 5.65096L10.612 5.05929L8.7981 1.38152C8.4731 0.72596 7.53144 0.717626 7.20366 1.38152Z"
                fill="#FE724C"
              />
            </svg>
          ))}
        </div>
        <span className="font-manrope font-bold text-[10px] sm:text-[14px] leading-[14px] sm:leading-[20px] text-navy whitespace-nowrap">
          4.9/5 From 2K+ Clients
        </span>
      </div>
    </div>
  );
}
