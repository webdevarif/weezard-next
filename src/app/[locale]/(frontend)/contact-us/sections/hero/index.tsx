/**
 * HeroSection Container
 *
 * Contact Us page hero matching Figma frame 65043:8102 and its ambient gradient
 * backdrop (65033:7848 / 65054:4565). Uses GSAP reveal, parallax, and magnetic
 * hover interactions with gsap.context() cleanup.
 */

"use client";

import React, { useEffect, useRef } from "react";
import {
  gsap,
  animateTextReveal,
  animateParallax,
  animateMagnetic,
} from "@/lib/animations/gsap";
import { HeroContent } from "./components/HeroContent";
import { HeroIllustration } from "./components/HeroIllustration";

/**
 * Contact Us Hero Section
 */
export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const illustrationRef = useRef<HTMLDivElement>(null);
  const decorShapeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, { duration: 0.85, y: 32, blur: 8 });
      }
      if (descRef.current) {
        animateTextReveal(descRef.current, { duration: 0.85, delay: 0.15, y: 22, blur: 6 });
      }

      if (illustrationRef.current && sectionRef.current) {
        animateParallax(illustrationRef.current, {
          yPercent: -8,
          trigger: sectionRef.current,
          scrub: 1,
        });
      }

      if (decorShapeRef.current && sectionRef.current) {
        animateParallax(decorShapeRef.current, {
          yPercent: 14,
          trigger: sectionRef.current,
          scrub: 1,
        });
      }

      if (ctaRef.current) {
        cleanups.push(animateMagnetic(ctaRef.current, 0.2));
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
      className="relative overflow-hidden py-[56px] sm:py-[80px] lg:py-[105px] bg-[linear-gradient(180deg,#FFFFFF_0%,#F5F7FA_100%)]"
    >
      {/* Ambient top-left purple-to-cyan gradient wash matching Figma 65033:7848 */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[180px] -start-[120px] w-[520px] sm:w-[760px] h-[480px] rounded-full bg-[linear-gradient(135deg,rgba(149,119,253,0.22)_0%,rgba(120,189,246,0.16)_100%)] blur-[110px]"
      />
      {/* Ambient top-right blue wash matching Figma 65033:7848 */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[140px] -end-[140px] w-[460px] sm:w-[680px] h-[440px] rounded-full bg-[#0068FF]/15 blur-[120px]"
      />
      {/* Decorative rotated geometric accent matching Figma 65054:4565 */}
      <div
        ref={decorShapeRef}
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute -top-[420px] -end-[260px] w-[960px] h-[860px] rounded-[141px] -rotate-[15deg] bg-[#D9D9D9]/15"
      />

      <div className="container relative z-[1]">
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-[40px] lg:gap-[48px] items-center">
          <HeroContent titleRef={titleRef} ctaRef={ctaRef} />
          <HeroIllustration illustrationRef={illustrationRef} />
        </div>
      </div>
    </section>
  );
}
