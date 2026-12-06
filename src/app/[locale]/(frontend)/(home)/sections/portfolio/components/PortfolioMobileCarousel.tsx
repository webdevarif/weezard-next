/**
 * PortfolioMobileCarousel Component
 * 
 * Mobile & tablet (< 1024px) carousel for portfolio project cards.
 * Enables touch swipe gestures with active bullet indicators.
 */

"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { Card } from "@/app/[locale]/components/ui/card";
import { Badge } from "@/app/[locale]/components/ui/badge";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselDots,
} from "@/app/[locale]/components/ui/carousel";
import { PortfolioMobileCarouselProps } from "../types";
import { gsap, animateCardTilt } from "@/lib/animations/gsap";

export const PortfolioMobileCarousel: React.FC<PortfolioMobileCarouselProps> = ({ items }) => {
  const carouselWrapperRef = useRef<HTMLDivElement>(null);

  // Layer 4: Tactile 3D tilt hover interaction on mobile/tablet portfolio cards
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const cleanups: Array<() => void> = [];
    const ctx = gsap.context(() => {
      const cards = carouselWrapperRef.current?.querySelectorAll<HTMLElement>(".portfolio-mobile-tilt-card");
      cards?.forEach((card) => {
        cleanups.push(animateCardTilt(card, { maxTilt: 6, scale: 1.015 }));
      });
    }, carouselWrapperRef);

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      ctx.revert();
    };
  }, [items]);

  return (
    <div ref={carouselWrapperRef} className="lg:hidden w-full">
      <Carousel
        opts={{
          align: "start",
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-4">
          {items.map((item, index) => (
            <CarouselItem key={`${item.id}-${index}`} className="basis-[90%] sm:basis-[60%] pl-4">
              <Card className="portfolio-mobile-tilt-card relative overflow-hidden rounded-[8px] sm:rounded-[16px] h-[340px] sm:h-[400px] border-0 sm:border sm:border-solid sm:border-[#CCD4EB]">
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
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselDots className="mt-6 [&_.carousel-bullet]:bg-[#D9D9D9] [&_.carousel-bullet-active]:!bg-[#305CD8]" />
      </Carousel>
    </div>
  );
};

