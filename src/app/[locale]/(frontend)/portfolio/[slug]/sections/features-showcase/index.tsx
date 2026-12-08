"use client";

/**
 * Features Showcase Section
 *
 * Case study feature breakdown matching Figma node 68297:36386:
 * - Two-column header row (`468fr` heading + `732fr` narrative paragraphs)
 * - Full-width rounded comparison matrix banner (`FeaturesTableBanner`)
 * - GSAP `animateTextReveal`, `animateStagger`, and `animateCardTilt` with `gsap.context()` cleanup
 */

import React, { useEffect, useRef } from "react";
import {
  gsap,
  ScrollTrigger,
  animateTextReveal,
  animateStagger,
} from "@/lib/animations/gsap";
import { FeaturesBannerCard } from "./components/FeaturesBannerCard";
import type { FeaturesShowcaseData } from "../../types";

interface FeaturesShowcaseSectionProps {
  data: FeaturesShowcaseData;
}

export default function FeaturesShowcaseSection({
  data,
}: FeaturesShowcaseSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context((self) => {
      if (headingRef.current) {
        animateTextReveal(headingRef.current, {
          scrollTrigger: true,
          duration: 0.85,
          y: 30,
          blur: 8,
        });
      }

      if (!prefersReducedMotion && copyRef.current) {
        const paragraphs = copyRef.current.querySelectorAll(
          "[data-features-paragraph]"
        );
        if (paragraphs.length) {
          gsap.set(paragraphs, { opacity: 0, y: 24 });
          ScrollTrigger.create({
            trigger: copyRef.current,
            start: "top 82%",
            once: true,
            onEnter: () => {
              self.add(() => {
                animateStagger(copyRef.current!, "[data-features-paragraph]", {
                  duration: 0.75,
                  stagger: 0.1,
                  ease: "power3.out",
                });
              });
            },
          });
        }
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="pb-[30px] pt-[60px] lg:pb-[50px] lg:pt-[100px]"
    >
      <div className="container max-w-[1368px] space-y-[40px] lg:space-y-[80px]">
        <div className="grid grid-cols-1 gap-[24px] lg:grid-cols-[minmax(0,468fr)_minmax(0,732fr)] lg:gap-x-[80px]">
          <div>
            <h2
              ref={headingRef}
              className="font-dm-sans text-[32px] font-bold leading-[1.2] -tracking-[0.03em] text-navy lg:text-title-2"
            >
              {data.heading}
            </h2>
          </div>

          <div ref={copyRef} className="space-y-[16px]">
            {data.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                data-features-paragraph=""
                className="font-manrope text-body-base text-secondary"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {data.bannerImage && (
          <FeaturesBannerCard image={data.bannerImage} alt={data.bannerAlt} />
        )}
      </div>
    </section>
  );
}
