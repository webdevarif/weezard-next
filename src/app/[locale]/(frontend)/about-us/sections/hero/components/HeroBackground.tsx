"use client";

/**
 * Hero Background Component
 *
 * Renders the About Us hero ambient radial/linear gradients and subtle
 * decorative geometric line rings with scroll-linked parallax depth.
 */

import React, { useEffect, useRef } from "react";
import { gsap, animateParallax } from "@/lib/animations/gsap";

export function HeroBackground() {
  const patternRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!patternRef.current) return;

    const ctx = gsap.context(() => {
      animateParallax(patternRef.current!, {
        yPercent: -10,
        scrub: 1,
      });
    }, patternRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden select-none"
      style={{
        background:
          "linear-gradient(180deg, #FFFFFF 0%, #F5F7FA 100%)",
      }}
    >
      {/* Mobile exact Figma 65004:3425 top-left & top-right linear ambient gradients */}
      <div
        className="block lg:hidden absolute inset-0 opacity-80"
        style={{
          background:
            "linear-gradient(135deg, rgba(120, 189, 247, 0.45) 0%, rgba(149, 120, 254, 0) 48%), linear-gradient(218deg, rgba(0, 104, 255, 0.38) 0%, rgba(0, 104, 255, 0) 46%)",
        }}
      />

      {/* Desktop top-left soft lavender/periwinkle ambient glow (matches Figma Rectangle 8910 fill 2) */}
      <div
        className="hidden lg:block absolute -left-[14%] -top-[22%] h-[580px] w-[580px] rounded-full opacity-80 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(120, 189, 247, 0.38) 0%, rgba(149, 120, 254, 0.24) 45%, rgba(149, 120, 254, 0) 75%)",
        }}
      />

      {/* Desktop top-right soft electric blue ambient glow (matches Figma Rectangle 8910 fill 3) */}
      <div
        className="hidden lg:block absolute -right-[10%] -top-[20%] h-[620px] w-[620px] rounded-full opacity-75 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, rgba(0, 104, 255, 0.34) 0%, rgba(0, 104, 255, 0) 72%)",
        }}
      />

      {/* Desktop architectural concentric line arcs matching Figma Group 1413375681 */}
      <div
        ref={patternRef}
        className="hidden lg:block absolute inset-0 opacity-[0.14]"
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 1920 800"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
        >
          <g stroke="#305CD8" strokeWidth="1">
            <ellipse cx="960" cy="400" rx="1150" ry="540" transform="rotate(-24 960 400)" />
            <ellipse cx="960" cy="400" rx="1020" ry="470" transform="rotate(-24 960 400)" />
            <ellipse cx="960" cy="400" rx="890" ry="400" transform="rotate(-24 960 400)" />
            <ellipse cx="960" cy="400" rx="760" ry="330" transform="rotate(-24 960 400)" />
            <ellipse cx="960" cy="400" rx="630" ry="260" transform="rotate(-24 960 400)" />
            <ellipse cx="960" cy="400" rx="500" ry="190" transform="rotate(-24 960 400)" />
          </g>
        </svg>
      </div>
    </div>
  );
}
