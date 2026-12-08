"use client";

/**
 * Opportunity Section
 *
 * Two-column narrative + stacked visual gallery matching Figma node 68297:36397:
 * - Left column (`432fr`, sticky on desktop): "The opportunity" heading + 3 paragraphs
 * - Right column (`768fr`): 3 stacked rounded showcase images
 * - GSAP `animateTextReveal` + `animateStagger` with `gsap.context()` cleanup
 */

import React, { useEffect, useRef } from "react";
import {
  gsap,
  ScrollTrigger,
  animateTextReveal,
  animateStagger,
} from "@/lib/animations/gsap";
import { OpportunityGallery } from "./components/OpportunityGallery";
import type { OpportunityData } from "../../types";

interface OpportunitySectionProps {
  data: OpportunityData;
}

export default function OpportunitySection({ data }: OpportunitySectionProps) {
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
          "[data-opportunity-paragraph]"
        );
        if (paragraphs.length) {
          gsap.set(paragraphs, { opacity: 0, y: 24 });
          ScrollTrigger.create({
            trigger: copyRef.current,
            start: "top 82%",
            once: true,
            onEnter: () => {
              self.add(() => {
                animateStagger(
                  copyRef.current!,
                  "[data-opportunity-paragraph]",
                  {
                    duration: 0.75,
                    stagger: 0.1,
                    ease: "power3.out",
                  }
                );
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
      className="overflow-x-clip pb-0 pt-[30px] lg:pb-0 lg:pt-[50px]"
    >
      <div className="container max-w-[1368px]">
        <div
          className={
            data.images.length > 0
              ? "grid grid-cols-1 gap-[32px] lg:grid-cols-[minmax(0,432fr)_minmax(0,768fr)] lg:gap-x-[80px]"
              : "grid grid-cols-1 gap-[32px]"
          }
        >
          <div className="flex flex-col gap-[20px] lg:sticky lg:top-[110px] lg:self-start lg:gap-[24px]">
            <h2
              ref={headingRef}
              className="font-dm-sans text-[32px] font-bold leading-[1.2] -tracking-[0.03em] text-navy lg:text-title-2"
            >
              {data.heading}
            </h2>

            <div ref={copyRef} className="space-y-[16px]">
              {data.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  data-opportunity-paragraph=""
                  className="font-manrope text-body-base text-secondary"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {data.images.length > 0 && (
            <OpportunityGallery images={data.images} />
          )}
        </div>
      </div>
    </section>
  );
}
