"use client";

/**
 * Value Card Component
 *
 * Single core value card inside the "Our Values" grid.
 * All 4 cards share the clean white bordered default state and transition
 * into the highlighted blue hover state with tactile 3D tilt interaction.
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { gsap, animateCardTilt } from "@/lib/animations/gsap";
import type { CoreValueItem } from "../types";

interface ValueCardProps {
  value: CoreValueItem;
}

export function ValueCard({ value }: ValueCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;

    let cleanupTilt: (() => void) | undefined;
    const ctx = gsap.context(() => {
      cleanupTilt = animateCardTilt(cardRef.current!, {
        maxTilt: 5,
        scale: 1.02,
      });
    }, cardRef);

    return () => {
      cleanupTilt?.();
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={cardRef}
      className={cn(
        "value-card group flex h-full min-h-[300px] cursor-pointer flex-col justify-between gap-[36px] rounded-[10px] border border-solid border-[#E0E6F6]/60 bg-white px-[24px] py-[50px] text-navy shadow-[0_10px_30px_rgba(37,75,148,0.04)] transition-colors duration-300 hover:border-blue hover:bg-blue hover:text-white hover:shadow-[0_18px_45px_rgba(48,92,216,0.24)] lg:border-[#E0E6F6] lg:shadow-none"
      )}
    >
      <div className="h-[45px] w-[45px] shrink-0">
        <Image
          src={value.icon}
          alt={`${value.title} icon`}
          width={45}
          height={45}
          className="h-[45px] w-[45px] object-contain transition-all duration-300 group-hover:brightness-0 group-hover:invert"
        />
      </div>

      <div className="space-y-[6px]">
        <h4 className="font-dm-sans text-[22px] font-bold leading-[1.3] text-navy transition-colors duration-300 group-hover:text-white lg:text-heading-1">
          {value.title}
        </h4>
        <p className="font-manrope text-[16px] font-normal leading-[1.5] text-secondary transition-colors duration-300 group-hover:text-white/95 lg:text-heading-2">
          {value.description}
        </p>
      </div>
    </div>
  );
}
