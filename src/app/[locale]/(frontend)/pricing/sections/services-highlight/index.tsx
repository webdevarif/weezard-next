"use client";

/**
 * Services Highlight Section
 *
 * Implements Figma node `65164:6846` ("services") showcasing Weezard's
 * broader digital capabilities alongside website & SEO packages.
 */

import React, { useEffect, useRef } from "react";
import {
  gsap,
  animateTextReveal,
  animateStagger,
} from "@/lib/animations/gsap";
import { SolutionsIntroCard } from "./components/SolutionsIntroCard";
import { ServicesListCard } from "./components/ServicesListCard";

export interface ServicesHighlightSectionProps {
  title?: string;
  visual?: { src: string; alt?: string };
  items?: { title: string; description: string }[];
}

export function ServicesHighlightSection({
  title,
  visual,
  items,
}: ServicesHighlightSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, {
          scrollTrigger: true,
          y: 26,
          blur: 6,
        });
      }
      if (descRef.current) {
        animateTextReveal(descRef.current, {
          scrollTrigger: true,
          delay: 0.12,
          y: 20,
          blur: 5,
        });
      }

      if (listRef.current) {
        const tween = animateStagger(listRef.current, "[data-stagger-item]", {
          stagger: 0.1,
          duration: 0.65,
        });
        tween.pause();
        gsap.to(tween, {
          progress: 1,
          duration: tween.totalDuration(),
          ease: "none",
          scrollTrigger: {
            trigger: listRef.current,
            start: "top 82%",
            once: true,
          },
        });
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-[60px] sm:py-[80px] lg:py-[120px] bg-white"
    >
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-[629fr_650fr] gap-[28px] lg:gap-[41px] items-stretch">
          <SolutionsIntroCard
            titleRef={titleRef}
            descRef={descRef}
            title={title}
            visual={visual}
          />
          <ServicesListCard listRef={listRef} items={items} />
        </div>
      </div>
    </section>
  );
}
