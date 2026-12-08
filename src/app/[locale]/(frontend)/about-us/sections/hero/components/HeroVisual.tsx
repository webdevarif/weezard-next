"use client";

/**
 * Hero Visual Component
 *
 * Displays the exported About Us isometric illustration with entrance reveal
 * and subtle scroll-linked parallax depth.
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import HeroIllustration from "../assets/hero-illustration.svg";
import { gsap, animateImage, animateParallax } from "@/lib/animations/gsap";
import SafeMediaImage from "@/components/media/SafeMediaImage";

export interface AboutHeroVisualProps {
  imageSrc?: string;
  imageAlt?: string;
}

export function HeroVisual({ imageSrc, imageAlt }: AboutHeroVisualProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (wrapperRef.current) {
        animateImage(wrapperRef.current, { duration: 1, delay: 0.3 });
      }
      if (parallaxRef.current) {
        animateParallax(parallaxRef.current, { yPercent: -8, scrub: 1 });
      }
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapperRef} className="relative flex items-center justify-center lg:justify-end">
      <div ref={parallaxRef} className="w-full max-w-[440px] sm:max-w-[520px] lg:max-w-[598px]">
        {imageSrc ? (
          <SafeMediaImage
            asset={{
              secureUrl: imageSrc,
              altText: imageAlt || "Weezard digital services and web solutions illustration",
            }}
            alt={imageAlt || "Weezard digital services and web solutions illustration"}
            width={598}
            height={480}
            priority
            className="h-auto w-full rounded-[16px] object-cover select-none"
          />
        ) : (
          <Image
            src={HeroIllustration}
            alt="Weezard digital services and web solutions illustration"
            priority
            className="h-auto w-full select-none"
          />
        )}
      </div>
    </div>
  );
}
