/**
 * Reviews Hero Visual Component
 *
 * Displays the right-hand client portrait with a smooth bottom fade
 * and the floating frosted-glass ClientRatingBadge anchored at bottom-left.
 */

import React from "react";
import Image from "next/image";
import HeroClientImage from "../assets/hero-client.png";
import { ClientRatingBadge } from "./ClientRatingBadge";
import SafeMediaImage from "@/components/media/SafeMediaImage";

export interface HeroVisualProps {
  /** Ref forwarded to the portrait container for GSAP entrance animation. */
  visualRef: React.RefObject<HTMLDivElement | null>;
  /** Ref forwarded to the floating glass badge for scroll parallax. */
  badgeRef: React.RefObject<HTMLDivElement | null>;
  heroClientImage?: { src: string; alt?: string };
  avatars?: { src: string; alt?: string }[];
}

/**
 * Right column visual block for the Reviews Hero section.
 */
export function HeroVisual({
  visualRef,
  badgeRef,
  heroClientImage,
  avatars,
}: HeroVisualProps) {
  return (
    <div
      ref={visualRef}
      className="relative w-full max-w-[390px] sm:max-w-[520px] lg:max-w-[649px] mx-auto lg:ml-auto flex justify-center items-end"
    >
      {/* Main Client Portrait */}
      <div className="relative w-full aspect-[649/648] [mask-image:linear-gradient(to_bottom,black_92%,transparent_100%)]">
        {heroClientImage?.src ? (
          <SafeMediaImage
            asset={{
              secureUrl: heroClientImage.src,
              altText:
                heroClientImage.alt || "Happy Weezard client giving two thumbs up",
            }}
            alt={
              heroClientImage.alt || "Happy Weezard client giving two thumbs up"
            }
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 649px"
            className="object-contain object-bottom select-none"
          />
        ) : (
          <Image
            src={HeroClientImage}
            alt="Happy Weezard client giving two thumbs up"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 649px"
            className="object-contain object-bottom select-none"
          />
        )}
      </div>

      {/* Floating Glassmorphism Rating Card (Figma: @41,488 desktop, bottom-left mobile) */}
      <div className="absolute bottom-[12px] sm:bottom-[19px] left-[18px] sm:left-[24px] lg:left-[41px] z-10">
        <ClientRatingBadge badgeRef={badgeRef} avatars={avatars} />
      </div>
    </div>
  );
}
