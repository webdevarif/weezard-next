"use client";

/**
 * Our Values Grid Component
 *
 * Wraps the "Our Values" section heading and 4-column core values cards
 * inside Figma's subtle bottom-weighted soft gray-blue gradient container.
 */

import React, { useEffect, useRef } from "react";
import { gsap, animateStagger, animateTextReveal } from "@/lib/animations/gsap";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselDots,
} from "@/app/[locale]/components/ui/carousel";
import { ValueCard } from "./ValueCard";
import type { CoreValueItem } from "../types";

interface OurValuesGridProps {
  values: CoreValueItem[];
}

export function OurValuesGrid({ values }: OurValuesGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, { scrollTrigger: true });
      }
      if (gridRef.current) {
        gsap.from(gridRef.current.querySelectorAll(".value-card"), {
          opacity: 0,
          y: 30,
          duration: 0.75,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 82%",
            once: true,
          },
        });
      } else if (containerRef.current) {
        animateStagger(containerRef.current, ".value-card");
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="rounded-[12px] bg-gradient-to-br from-[#305CD8] via-[#6B4FD5] to-[#903DD1] p-[1px] lg:p-0 lg:bg-none lg:rounded-[16px]"
    >
      <div
        className="overflow-hidden rounded-[11px] pt-[40px] pb-[32px] lg:rounded-[16px] lg:px-[50px] lg:py-[70px]"
        style={{
          background:
            "linear-gradient(135deg, #FFFFFF 0%, #F7F9FC 55%, #F2EEFF 100%)",
        }}
      >
        <h3
          ref={titleRef}
          className="mb-[24px] px-[20px] text-left lg:text-center font-dm-sans text-[32px] font-bold leading-[45px] tracking-[-0.02em] text-navy lg:mb-[30px] lg:px-0 lg:text-title-2"
        >
          Our Values
        </h3>

        {/* Mobile & Tablet Horizontal Carousel matching Figma 65006:3740 */}
        <div className="overflow-hidden pl-[20px] lg:hidden">
          <Carousel opts={{ align: "start", loop: false }} className="w-full overflow-hidden">
            <CarouselContent className="-ml-4 pr-[20px]">
              {values.map((value) => (
                <CarouselItem
                  key={value.title}
                  className="basis-[290px] pl-4 sm:basis-[310px]"
                >
                  <ValueCard value={value} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselDots className="mt-[24px] gap-[10px] py-0 pr-[20px] [&>button]:size-[12px] [&>button]:border-0 [&>button]:bg-[#D9D9D9] [&>button[aria-selected='true']]:bg-blue" />
          </Carousel>
        </div>

        {/* Desktop 4-Column Grid */}
        <div
          ref={gridRef}
          className="hidden lg:grid lg:grid-cols-4 lg:gap-[20px]"
        >
          {values.map((value) => (
            <ValueCard key={value.title} value={value} />
          ))}
        </div>
      </div>
    </div>
  );
}
