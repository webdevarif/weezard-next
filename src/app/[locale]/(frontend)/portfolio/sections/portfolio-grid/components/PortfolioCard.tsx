/**
 * PortfolioCard Component
 *
 * Renders an elevated white portfolio project card matching Figma 65071:4666:
 * - Rounded-[12px] white container with 12px padding and soft blue drop shadow
 * - 396:302.5 aspect-ratio thumbnail with top-left yellow category badge
 * - Bottom row with 18px DM Sans Semibold title and circular arrow-up-right action button
 * - GSAP Layer 4 pointer-reactive 3D tilt (animateCardTilt) with gsap.context() cleanup
 * - Localized <Link> routing to /portfolio/[slug]
 */

"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/lib/i18n/routing";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { animateCardTilt, gsap } from "@/lib/animations/gsap";
import { PortfolioCardProps } from "../types";

/**
 * Displays a single clickable portfolio project card with 3D hover tilt.
 */
export const PortfolioCard: React.FC<PortfolioCardProps> = ({ project }) => {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const imageString =
    typeof project.image === "string" ? project.image.trim() : null;

  useEffect(() => {
    const cardEl = cardRef.current;
    if (!cardEl) return;

    // Respect user reduced-motion preferences before attaching pointer tilt
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let removeTiltListeners: (() => void) | undefined;
    const ctx = gsap.context(() => {
      removeTiltListeners = animateCardTilt(cardEl, {
        maxTilt: 4,
        scale: 1.012,
      });
    }, cardRef);

    return () => {
      removeTiltListeners?.();
      ctx.revert();
    };
  }, []);

  return (
    <Link
      ref={cardRef}
      href={`/portfolio/${project.slug}`}
      className="portfolio-card-item group relative block w-full h-[350px] sm:h-[420px] lg:h-[519px] rounded-[12px] lg:rounded-[16px] overflow-hidden bg-navy shadow-[0_9px_45px_rgba(0,95,200,0.12)] hover:shadow-[0_14px_50px_rgba(0,95,200,0.22)] transition-shadow duration-300 will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
    >
      {/* Full-Bleed Project Image or Navy Placeholder */}
      {imageString ? (
        <SafeMediaImage
          asset={{ secureUrl: imageString, altText: project.title }}
          alt={project.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1400px) 50vw, 640px"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />
      ) : project.image && typeof project.image !== "string" ? (
        <Image
          src={project.image}
          alt={project.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1400px) 50vw, 640px"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(65%_75%_at_25%_20%,rgba(48,92,216,0.45)_0%,transparent_65%),radial-gradient(50%_60%_at_80%_20%,rgba(144,61,209,0.35)_0%,transparent_70%),linear-gradient(135deg,#092856_0%,#113775_55%,#092856_100%)]"
        />
      )}

      {/* Bottom Dark-Navy Gradient Overlay matching Figma 65025:4611 & 65033:7597 */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,40,86,0)_35%,rgba(9,40,86,0.88)_100%)] transition-opacity duration-300"
      />

      {/* Yellow Category Pill Badge (top-left offset 20px matching Figma 65032:4914) */}
      <span className="absolute top-[20px] left-[20px] z-10 inline-flex items-center justify-center rounded-[6px] bg-yellow px-[6px] py-[4px] font-manrope font-semibold text-[14px] leading-[20px] text-navy shadow-[0_10px_30px_rgba(226,198,0,0.41)]">
        {project.category}
      </span>

      {/* Card Footer Overlay: White DM Sans Bold Title + Circular Yellow Arrow Button */}
      <div className="absolute inset-x-0 bottom-0 p-[20px] lg:px-[30px] lg:py-[24px] z-10 flex items-center justify-between gap-4">
        <h3 className="font-dm-sans font-bold text-[18px] sm:text-[20px] lg:text-[24px] leading-[1.35] lg:leading-[32px] text-white line-clamp-2">
          {project.title}
        </h3>

        <span
          aria-hidden="true"
          className="w-[50px] h-[50px] lg:w-[70px] lg:h-[70px] rounded-full border-[2px] border-solid border-yellow text-yellow inline-flex items-center justify-center shrink-0 transition-all duration-300 group-hover:bg-yellow group-hover:text-navy"
        >
          <ArrowUpRight className="w-[22px] h-[22px] lg:w-[26px] lg:h-[26px] stroke-[1.75]" />
        </span>
      </div>
    </Link>
  );
};
