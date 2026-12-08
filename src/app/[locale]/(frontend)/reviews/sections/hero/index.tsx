"use client";

/**
 * Reviews Hero Section
 *
 * Full-width hero banner matching Figma node 68297:36529:
 * - Soft blue-lavender gradient background with subtle concentric contour lines
 * - Left column: Display headline, subtitle, and "See Our Services" CTA button
 * - Right column: Client portrait and frosted-glass 4.9/5 rating badge
 * - Layer 1 & 3 GSAP animations with gsap.context() cleanup on unmount
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import {
  gsap,
  animateTextReveal,
  animateParallax,
  animateMagnetic,
} from "@/lib/animations/gsap";
import HeroBg from "./assets/hero-bg.svg";
import { HeroContent } from "./components/HeroContent";
import { HeroVisual } from "./components/HeroVisual";

export interface ReviewsHeroSectionProps {
  badge?: string;
  title?: string;
  subtitle?: string;
  heroClientImage?: { src: string; alt?: string };
  avatars?: { src: string; alt?: string }[];
}

/**
 * Hero section for the Client Reviews page.
 */
export default function ReviewsHeroSection({
  badge,
  title,
  subtitle,
  heroClientImage,
  avatars,
}: ReviewsHeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      // Layer 1: Headline blur + upward reveal at 0ms
      if (headingRef.current) {
        animateTextReveal(headingRef.current, { duration: 0.85, y: 32, blur: 8 });
      }

      // Layer 1: Subtitle & CTA fade-up at 150ms
      if (subtitleRef.current) {
        gsap.fromTo(
          subtitleRef.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.75, delay: 0.15, ease: "power3.out" }
        );
      }

      if (ctaRef.current) {
        gsap.fromTo(
          ctaRef.current,
          { opacity: 0, y: 20, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.7,
            delay: 0.25,
            ease: "power3.out",
          }
        );

        // Layer 4: Subtle magnetic pull on primary CTA
        cleanups.push(animateMagnetic(ctaRef.current, 0.15));
      }

      // Layer 1: Hero visual entrance at 300ms
      if (visualRef.current) {
        gsap.fromTo(
          visualRef.current,
          { opacity: 0, y: 28, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            delay: 0.3,
            ease: "power3.out",
          }
        );
      }

      // Layer 3: Subtle scroll-linked parallax on background waves & floating rating badge
      if (bgRef.current && sectionRef.current) {
        animateParallax(bgRef.current, {
          yPercent: -8,
          trigger: sectionRef.current,
          scrub: 1,
        });
      }

      if (badgeRef.current && sectionRef.current) {
        animateParallax(badgeRef.current, {
          yPercent: -14,
          trigger: sectionRef.current,
          scrub: 1,
        });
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
      className="relative overflow-hidden bg-[linear-gradient(180deg,#FFFFFF_0%,#F5F7FA_100%)] pt-[60px] pb-[60px] lg:pt-[79px] lg:pb-[73px]"
    >
      {/* Ambient Lavender-Blue Corner Glows matching Figma 68297:37024 / Rectangle 8910 */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-[100px] -left-[110px] w-[340px] h-[340px] lg:-top-[180px] lg:-left-[120px] lg:w-[620px] lg:h-[620px] rounded-full bg-[linear-gradient(135deg,rgba(120,189,246,0.45)_0%,rgba(149,119,253,0.25)_55%,rgba(149,119,253,0)_100%)] lg:bg-[#77BDEC]/25 blur-[80px] lg:blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-[90px] -right-[100px] w-[320px] h-[340px] lg:-top-[160px] lg:-right-[120px] lg:w-[640px] lg:h-[640px] rounded-full bg-[#0068FF]/30 lg:bg-[#0068FF]/20 blur-[90px] lg:blur-[140px]"
      />

      {/* Concentric Wavy Contour Lines Backdrop (desktop only, per Figma 68297:36533 vs mobile 68297:37024) */}
      <div
        ref={bgRef}
        aria-hidden="true"
        className="hidden lg:block pointer-events-none select-none absolute inset-0 w-full h-full opacity-90"
      >
        <Image
          src={HeroBg}
          alt=""
          fill
          priority
          className="object-cover object-center"
        />
      </div>

      {/* Main Content Container (Figma: 1320px content width) */}
      <div className="container max-w-[1320px] relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,600px)_minmax(0,649px)] items-center justify-between gap-[40px] lg:gap-[48px] xl:gap-[71px]">
          <HeroContent
            headingRef={headingRef}
            subtitleRef={subtitleRef}
            ctaRef={ctaRef}
            badge={badge}
            title={title}
            subtitle={subtitle}
          />
          <HeroVisual
            visualRef={visualRef}
            badgeRef={badgeRef}
            heroClientImage={heroClientImage}
            avatars={avatars}
          />
        </div>
      </div>
    </section>
  );
}
