/**
 * PortfolioVerticalSlider Component
 * 
 * Desktop 2-column continuous vertical scrolling ticker showcasing portfolio cards.
 * Left column smoothly scrolls UP, right column scrolls DOWN.
 * Pauses on hover for user inspection.
 */

"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { Link } from "@/lib/i18n/routing";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { Card } from "@/app/[locale]/components/ui/card";
import { Badge } from "@/app/[locale]/components/ui/badge";
import { PortfolioItem, PortfolioVerticalSliderProps } from "../types";
import styles from "../portfolio.module.css";
import { gsap, animateCardTilt } from "@/lib/animations/gsap";

function renderShowcaseCardContent(item: PortfolioItem) {
  const imageString =
    typeof item.image === "string" ? item.image.trim() : null;
  const label = item.title || item.category;

  const media = imageString ? (
    <SafeMediaImage
      asset={{ secureUrl: imageString, altText: label }}
      alt={label}
      fill
      className="object-cover"
      sizes="(max-width: 768px) 100vw, 50vw"
    />
  ) : item.image && typeof item.image !== "string" ? (
    <Image
      src={item.image}
      alt={label}
      fill
      className="object-cover"
      sizes="(max-width: 768px) 100vw, 50vw"
    />
  ) : (
    <div className="flex h-full w-full flex-col justify-end bg-[radial-gradient(60%_70%_at_25%_20%,rgba(48,92,216,0.45)_0%,transparent_65%),linear-gradient(135deg,#092856_0%,#113775_60%,#092856_100%)] p-6">
      {item.title && (
        <p className="font-dm-sans text-[20px] font-bold leading-snug text-white">
          {item.title}
        </p>
      )}
    </div>
  );

  const inner = (
    <>
      <Badge
        variant="outline"
        className="absolute top-[16px] left-[18px] z-10 bg-black/68 backdrop-blur-[40px] rounded-[6px] text-white uppercase text-[14px] border-none px-[6px] py-[4px]"
      >
        {item.category}
      </Badge>
      {media}
    </>
  );

  if (item.slug) {
    return (
      <Link
        href={`/portfolio/${item.slug}`}
        aria-label={label}
        className="relative block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-inset"
      >
        {inner}
      </Link>
    );
  }

  return inner;
}

export const PortfolioVerticalSlider: React.FC<PortfolioVerticalSliderProps> = ({ items }) => {
  const sliderWrapperRef = useRef<HTMLDivElement>(null);

  // Separate into alternating left & right column streams matching Figma layout
  const leftCol = items.filter((_, idx) => idx % 2 === 0);
  const rightCol = items.filter((_, idx) => idx % 2 === 1);

  // If a column has too few items, duplicate to maintain smooth infinite scrolling
  const leftItems = leftCol.length > 0 ? (leftCol.length < 3 ? [...leftCol, ...leftCol, ...leftCol] : leftCol) : items;
  const rightItems = rightCol.length > 0 ? (rightCol.length < 3 ? [...rightCol, ...rightCol, ...rightCol] : rightCol) : items;

  // Layer 4: Tactile 3D tilt hover interaction on desktop portfolio cards (re-binds on category filter change)
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const cleanups: Array<() => void> = [];
    const ctx = gsap.context(() => {
      const cards = sliderWrapperRef.current?.querySelectorAll<HTMLElement>(".portfolio-tilt-card");
      cards?.forEach((card) => {
        cleanups.push(animateCardTilt(card, { maxTilt: 6, scale: 1.015 }));
      });
    }, sliderWrapperRef);

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      ctx.revert();
    };
  }, [items]);

  return (
    <div ref={sliderWrapperRef} className="hidden lg:block">
      <div className={`${styles.sliderContainer} group relative h-[650px] overflow-hidden`}>
        <div className="grid grid-cols-2 gap-6">
          {/* Left Column - Continuous Scroll UP */}
          <div className={`${styles.sliderColUp} slider-col up`}>
            <div className="space-y-6">
              {[...leftItems, ...leftItems].map((item, index) => (
                <Card
                  key={`up-${item.id}-${index}`}
                  className="portfolio-tilt-card relative overflow-hidden rounded-[16px] h-[400px] border border-solid border-[#CCD4EB]"
                >
                  {renderShowcaseCardContent(item)}
                </Card>
              ))}
            </div>
          </div>

          {/* Right Column - Continuous Scroll DOWN */}
          <div className={`${styles.sliderColDown} slider-col down`}>
            <div className="space-y-6">
              {[...rightItems, ...rightItems].map((item, index) => (
                <Card
                  key={`down-${item.id}-${index}`}
                  className="portfolio-tilt-card relative overflow-hidden rounded-[16px] h-[400px] border border-solid border-[#CCD4EB]"
                >
                  {renderShowcaseCardContent(item)}
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

