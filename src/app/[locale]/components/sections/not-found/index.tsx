"use client";

/**
 * NotFoundSection Component
 *
 * Full-bleed 404 Not Found section matching Weezard's hero aesthetic:
 * - Soft #FFFFFF -> #F5F7FA gradient wash with lavender and #0068FF ambient glows
 * - Subtle concentric arc backdrop with scroll parallax
 * - Centered NotFoundVisual and NotFoundActions
 */

import React, { useEffect, useRef } from "react";
import { gsap, animateParallax } from "@/lib/animations/gsap";
import { NotFoundVisual } from "./components/NotFoundVisual";
import { NotFoundActions } from "./components/NotFoundActions";

export default function NotFoundSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const arcsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!arcsRef.current) return;

    const ctx = gsap.context(() => {
      animateParallax(arcsRef.current!, { yPercent: -10, scrub: 1 });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative z-0 flex min-h-[calc(100vh-80px)] items-center overflow-hidden py-[72px] lg:py-[110px]"
      style={{
        background: "linear-gradient(180deg, #FFFFFF 0%, #F5F7FA 100%)",
      }}
    >
      {/* Top-left soft lavender glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[12%] -top-[20%] -z-10 h-[520px] w-[520px] rounded-full opacity-75 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(120, 189, 247, 0.35) 0%, rgba(149, 120, 254, 0.22) 45%, rgba(149, 120, 254, 0) 75%)",
        }}
      />

      {/* Top-right soft electric blue glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[10%] -top-[18%] -z-10 h-[560px] w-[560px] rounded-full opacity-70 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, rgba(0, 104, 255, 0.32) 0%, rgba(0, 104, 255, 0) 72%)",
        }}
      />

      {/* Subtle concentric arcs */}
      <div
        ref={arcsRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.12]"
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 1920 800"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
        >
          <g stroke="#305CD8" strokeWidth="1">
            <ellipse cx="960" cy="400" rx="1080" ry="500" transform="rotate(-20 960 400)" />
            <ellipse cx="960" cy="400" rx="900" ry="410" transform="rotate(-20 960 400)" />
            <ellipse cx="960" cy="400" rx="720" ry="320" transform="rotate(-20 960 400)" />
            <ellipse cx="960" cy="400" rx="540" ry="230" transform="rotate(-20 960 400)" />
          </g>
        </svg>
      </div>

      <div className="container relative z-10 flex flex-col items-center text-center">
        <NotFoundVisual />
        <NotFoundActions />
      </div>
    </section>
  );
}
