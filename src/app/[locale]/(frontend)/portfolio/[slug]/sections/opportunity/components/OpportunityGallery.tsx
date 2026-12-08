"use client";

/**
 * Opportunity Gallery Component
 *
 * Displays the 3 stacked 1:1 visual showcase cards (`rounded-[8px]`, `gap-[16px]`)
 * matching Figma node 68297:36409:
 * - Scroll-triggered stagger reveal via `animateStagger`
 * - Tactile Layer 4 pointer-reactive 3D tilt via `animateCardTilt`
 * - Proper listener & `gsap.context()` cleanup on unmount
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import {
  gsap,
  ScrollTrigger,
  animateStagger,
  animateCardTilt,
} from "@/lib/animations/gsap";
import type { OpportunityImage } from "../../../types";

interface OpportunityGalleryProps {
  images: OpportunityImage[];
}

export function OpportunityGallery({ images }: OpportunityGalleryProps) {
  const galleryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const galleryEl = galleryRef.current;
    if (!galleryEl || images.length === 0) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    const cleanups: Array<() => void> = [];

    const ctx = gsap.context((self) => {
      const cards = galleryEl.querySelectorAll<HTMLElement>(
        "[data-opportunity-card]"
      );

      if (cards.length) {
        gsap.set(cards, { opacity: 0, y: 30 });
        ScrollTrigger.create({
          trigger: galleryEl,
          start: "top 82%",
          once: true,
          onEnter: () => {
            self.add(() => {
              animateStagger(galleryEl, "[data-opportunity-card]", {
                duration: 0.8,
                stagger: 0.12,
                ease: "power3.out",
              });
            });
          },
        });

        cards.forEach((card) => {
          cleanups.push(
            animateCardTilt(card, {
              maxTilt: 3,
              scale: 1.012,
            })
          );
        });
      }
    }, galleryRef);

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [images.length]);

  if (images.length === 0) {
    return null;
  }

  return (
    <div ref={galleryRef} className="space-y-[16px]">
      {images.map((item, index) => (
        <div
          key={index}
          data-opportunity-card=""
          className="overflow-hidden rounded-[8px] shadow-[0_8px_30px_rgba(9,40,86,0.05)] will-change-transform"
        >
          {typeof item.src === "string" ? (
            <SafeMediaImage
              asset={{ secureUrl: item.src, altText: item.alt }}
              alt={item.alt}
              width={768}
              height={768}
              sizes="(max-width: 1024px) 100vw, 768px"
              className="block h-auto w-full max-w-full"
            />
          ) : (
            <Image
              src={item.src}
              alt={item.alt}
              sizes="(max-width: 1024px) 100vw, 768px"
              className="block h-auto w-full max-w-full"
            />
          )}
        </div>
      ))}
    </div>
  );
}
