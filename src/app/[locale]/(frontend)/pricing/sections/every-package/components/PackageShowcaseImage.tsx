"use client";

/**
 * PackageShowcaseImage Component
 *
 * Right visual card in the Every Package section (`65141:6213`) featuring
 * a rounded growth-chart visual and Layer 4 tactile 3D tilt hover interaction.
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { animateCardTilt } from "@/lib/animations/gsap";
import EveryPackagePhoto from "../assets/every-package-photo.webp";
import SafeMediaImage from "@/components/media/SafeMediaImage";

export interface PackageShowcaseImageProps {
  photo?: { src: string; alt?: string };
}

export function PackageShowcaseImage({ photo }: PackageShowcaseImageProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    // Layer 4: Subtle 3D tilt-reactive card hover
    return animateCardTilt(card, { maxTilt: 4, scale: 1.01 });
  }, []);

  return (
    <div
      ref={cardRef}
      className="relative overflow-hidden rounded-[16px] min-h-[280px] sm:min-h-[360px] lg:min-h-[487px] h-full shadow-[0_14px_40px_rgba(9,40,86,0.08)]"
    >
      {photo?.src ? (
        <SafeMediaImage
          asset={{
            secureUrl: photo.src,
            altText: photo.alt || "Business growth percentage and upward trajectory",
          }}
          alt={photo.alt || "Business growth percentage and upward trajectory"}
          fill
          sizes="(max-width: 1024px) 100vw, 690px"
          className="object-cover"
        />
      ) : (
        <Image
          src={EveryPackagePhoto}
          alt="Business growth percentage and upward trajectory"
          fill
          sizes="(max-width: 1024px) 100vw, 690px"
          className="object-cover"
        />
      )}
    </div>
  );
}
