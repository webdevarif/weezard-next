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
import { Card } from "@/app/[locale]/components/ui/card";
import { Badge } from "@/app/[locale]/components/ui/badge";
import { PortfolioVerticalSliderProps } from "../types";
import styles from "../portfolio.module.css";
import { gsap, animateCardTilt } from "@/lib/animations/gsap";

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
                  <Badge className="absolute top-[16px] left-[18px] z-10 bg-black/68 backdrop-blur-[40px] rounded-[6px] text-white uppercase text-[14px] border-none px-[6px] py-[4px]">
                    {item.category}
                  </Badge>
                  <Image
                    src={item.image}
                    alt={item.category}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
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
                  <Badge className="absolute top-[16px] left-[18px] z-10 bg-black/68 backdrop-blur-[40px] rounded-[6px] text-white uppercase text-[14px] border-none px-[6px] py-[4px]">
                    {item.category}
                  </Badge>
                  <Image
                    src={item.image}
                    alt={item.category}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

