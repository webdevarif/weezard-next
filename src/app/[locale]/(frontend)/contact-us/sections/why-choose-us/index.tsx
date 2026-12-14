/**
 * WhyChooseUsSection Container
 *
 * Implements Figma node 65068:12400 ("Why Small Businesses Choose Us").
 * Uses a 12-column overlapping CSS Grid on desktop so the royal-blue BenefitsCard
 * cleanly overlaps the left side of the team collaboration photo, with GSAP
 * scroll reveal, parallax, and 3D card tilt interactions.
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
import WhyChooseBanner from "./assets/why-choose-banner.webp";
import { BenefitsCard } from "./components/BenefitsCard";
import { BenefitItem } from "./types";
import SafeMediaImage from "@/components/media/SafeMediaImage";

const BENEFIT_ITEMS: BenefitItem[] = [
  { id: "website", text: "Build a new website or redesign your current one" },
  { id: "marketing", text: "Launch a smart digital marketing campaign" },
  { id: "seo", text: "Set up SEO and content strategies that work" },
  { id: "white-label", text: "Get help with white-label solutions for your agency" },
  { id: "consultation", text: "Book a free consultation to discuss your goals" },
];

export interface ContactWhyChooseUsProps {
  title?: string;
  bannerImage?: { src: string; alt?: string };
  items?: { title: string; description?: string }[];
}

/**
 * Why Small Businesses Choose Us Section
 */
export default function WhyChooseUsSection({
  title = "Why Small Businesses Choose Us",
  bannerImage,
  items,
}: ContactWhyChooseUsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  const resolvedBenefits: BenefitItem[] =
    items && items.length > 0
      ? items.map((item, idx) => ({
          id: `benefit-${idx}`,
          text: item.description ? `${item.title} — ${item.description}` : item.title,
        }))
      : BENEFIT_ITEMS;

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

      if (imageRef.current && sectionRef.current) {
        animateParallax(imageRef.current, {
          yPercent: -6,
          trigger: sectionRef.current,
          scrub: 1,
        });
      }

      if (cardRef.current) {
        cleanups.push(
          animateCardTilt(cardRef.current, { maxTilt: 3.5, scale: 1.01 })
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
        {/*
          Mobile (< lg): Title -> BenefitsCard -> Photo
          Desktop (lg+): 12-column overlapping grid where photo spans rows 1-2
          and BenefitsCard overlaps the left edge of the photo on row 2.
        */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-[16px] lg:gap-y-[40px] items-start">
          <div className="order-1 lg:order-none lg:col-start-1 lg:col-end-6 lg:row-start-1 lg:pr-6">
            <h2
              ref={titleRef}
              className="text-[32px] sm:text-[38px] lg:text-[45px] font-bold font-dm-sans leading-[45px] lg:leading-[1.2] tracking-[-0.01em] lg:tracking-[-0.02em] text-navy max-w-[536px]"
            >
              {title}
            </h2>
          </div>

          <div
            ref={imageRef}
            className="order-3 lg:order-none lg:col-start-6 lg:col-end-13 lg:row-start-1 lg:row-span-2 relative overflow-hidden rounded-[8px] lg:rounded-[16px]"
          >
            {bannerImage?.src ? (
              <SafeMediaImage
                asset={{
                  secureUrl: bannerImage.src,
                  altText: bannerImage.alt || "Weezard digital strategists collaborating at a laptop",
                }}
                alt={bannerImage.alt || "Weezard digital strategists collaborating at a laptop"}
                width={739}
                height={630}
                className="w-full h-[320px] sm:h-[400px] lg:h-[630px] object-cover block"
              />
            ) : (
              <Image
                src={WhyChooseBanner}
                alt="Weezard digital strategists collaborating at a laptop"
                width={739}
                height={630}
                className="w-full h-[320px] sm:h-[400px] lg:h-[630px] object-cover block"
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(9,40,86,0)_60%,rgba(9,40,86,0.25)_100%)]"
            />
          </div>

          <div className="order-2 lg:order-none lg:col-start-1 lg:col-end-8 lg:row-start-2 relative z-[10] lg:self-end lg:mb-[29px]">
            <BenefitsCard items={resolvedBenefits} cardRef={cardRef} />
          </div>
        </div>
      </div>
    </section>
  );
}
