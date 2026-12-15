/**
 * PortfolioMobileCarousel Component
 * 
 * Mobile & tablet (< 1024px) carousel for portfolio project cards.
 * Enables touch swipe gestures with active bullet indicators.
 */

"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { Link } from "@/lib/i18n/routing";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { Card } from "@/app/[locale]/components/ui/card";
import { Badge } from "@/app/[locale]/components/ui/badge";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselDots,
} from "@/app/[locale]/components/ui/carousel";
import { PortfolioItem, PortfolioMobileCarouselProps } from "../types";
import { gsap, animateCardTilt } from "@/lib/animations/gsap";

function renderMobileCardContent(item: PortfolioItem) {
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
        <p className="font-dm-sans text-[18px] font-bold leading-snug text-white">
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
                {renderMobileCardContent(item)}
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselDots
          maxDots={7}
          className="mt-6 [&_.carousel-bullet]:bg-[#D9D9D9] [&_.carousel-bullet-active]:!bg-[#305CD8]"
        />
      </Carousel>
    </div>
  );
};

