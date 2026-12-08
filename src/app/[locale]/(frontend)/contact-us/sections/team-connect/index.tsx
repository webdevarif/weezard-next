/**
 * TeamConnectSection Container
 *
 * Implements Figma node 65068:12397 pairing the TeamInfoCard on the left with
 * the smiling Weezard team photograph on the right. Animated with GSAP text
 * reveal, card tilt, and subtle image parallax.
 */

"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import {
  gsap,
  animateTextReveal,
  animateParallax,
  animateCardTilt,
} from "@/lib/animations/gsap";
import TeamBanner from "./assets/team-banner.webp";
import { TeamInfoCard } from "./components/TeamInfoCard";
import SafeMediaImage from "@/components/media/SafeMediaImage";

export interface TeamConnectSectionProps {
  title?: string;
  description?: string;
  bannerImage?: { src: string; alt?: string };
  cta?: { label: string; href: string };
}

/**
 * Who Will You Talk With Section
 */
export default function TeamConnectSection({
  title,
  description,
  bannerImage,
  cta,
}: TeamConnectSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, {
          duration: 0.85,
          y: 28,
          blur: 8,
          scrollTrigger: true,
        });
      }

      if (descRef.current) {
        animateTextReveal(descRef.current, {
          duration: 0.75,
          delay: 0.12,
          y: 20,
          blur: 5,
          scrollTrigger: true,
        });
      }

      if (imageRef.current && sectionRef.current) {
        animateParallax(imageRef.current, {
          yPercent: -5,
          trigger: sectionRef.current,
          scrub: 1,
        });
      }

      if (cardRef.current) {
        cleanups.push(
          animateCardTilt(cardRef.current, { maxTilt: 3, scale: 1.01 })
        );
      }
    }, sectionRef);

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-[60px] sm:py-[90px] lg:py-[120px] bg-white overflow-hidden"
    >
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-[616fr_674fr] gap-[20px] lg:gap-[30px] items-stretch">
          <div className="order-2 lg:order-1 flex">
            <TeamInfoCard
              titleRef={titleRef}
              descRef={descRef}
              cardRef={cardRef}
              title={title}
              description={description}
              cta={cta}
            />
          </div>

          <div
            ref={imageRef}
            className="order-1 lg:order-2 relative overflow-hidden rounded-[8px] lg:rounded-[16px] h-[280px] sm:h-[360px] lg:h-full lg:min-h-[430px]"
          >
            {bannerImage?.src ? (
              <SafeMediaImage
                asset={{
                  secureUrl: bannerImage.src,
                  altText:
                    bannerImage.alt ||
                    "Weezard digital experts smiling during a collaborative discussion",
                }}
                alt={
                  bannerImage.alt ||
                  "Weezard digital experts smiling during a collaborative discussion"
                }
                width={674}
                height={430}
                className="w-full h-full object-cover block"
              />
            ) : (
              <Image
                src={TeamBanner}
                alt="Weezard digital experts smiling during a collaborative discussion"
                width={674}
                height={430}
                className="w-full h-full object-cover block"
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(9,40,86,0)_65%,rgba(9,40,86,0.22)_100%)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
