"use client";

/**
 * Features Banner Card Component
 *
 * Displays the full-width feature comparison matrix image inside a rounded card
 * (`rounded-[8px]`) with subtle scroll entrance and tactile Layer 4 3D pointer tilt.
 */

import React, { useEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { gsap, ScrollTrigger, animateCardTilt } from "@/lib/animations/gsap";

interface FeaturesBannerCardProps {
  image: StaticImageData | string | null;
  alt: string;
}

export function FeaturesBannerCard({ image, alt }: FeaturesBannerCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const imageString = typeof image === "string" ? image.trim() : null;
  const hasImage = Boolean(imageString) || (image !== null && typeof image !== "string");

  useEffect(() => {
    const cardEl = cardRef.current;
    if (!cardEl || !hasImage) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    let cleanupTilt: (() => void) | undefined;

    const ctx = gsap.context((self) => {
      gsap.set(cardEl, { opacity: 0, y: 32, scale: 0.98 });

      ScrollTrigger.create({
        trigger: cardEl,
        start: "top 85%",
        once: true,
        onEnter: () => {
          self.add(() => {
            gsap.to(cardEl, {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.85,
              ease: "power3.out",
            });
          });
        },
      });

      cleanupTilt = animateCardTilt(cardEl, {
        maxTilt: 1.8,
        scale: 1.006,
      });
    }, cardRef);

    return () => {
      cleanupTilt?.();
      ctx.revert();
    };
  }, [hasImage]);

  if (!hasImage) {
    return null;
  }

  return (
    <div
      ref={cardRef}
      className="overflow-hidden rounded-[8px] shadow-[0_12px_40px_rgba(9,40,86,0.06)] will-change-transform"
    >
      {imageString ? (
        <SafeMediaImage
          asset={{ secureUrl: imageString, altText: alt }}
          alt={alt}
          width={1320}
          height={780}
          sizes="(max-width: 1368px) 100vw, 1320px"
          className="block h-auto w-full max-w-full"
        />
      ) : (
        <Image
          src={image as StaticImageData}
          alt={alt}
          sizes="(max-width: 1368px) 100vw, 1320px"
          className="block h-auto w-full max-w-full"
        />
      )}
    </div>
  );
}
