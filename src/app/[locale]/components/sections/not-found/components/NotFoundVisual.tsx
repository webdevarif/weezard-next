"use client";

/**
 * NotFoundVisual Component
 *
 * Renders the oversized gradient "404" typographic centerpiece with decorative
 * floating geometric accents and GSAP scroll/entrance animations.
 */

import React, { useEffect, useRef } from "react";
import { gsap, animateParallax, animateTextReveal } from "@/lib/animations/gsap";

export function NotFoundVisual() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (codeRef.current) {
        animateTextReveal(codeRef.current, { duration: 0.9, delay: 0, y: 36, blur: 10 });
      }
      if (badgeRef.current) {
        animateParallax(badgeRef.current, { yPercent: -16, scrub: 1 });
      }
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapperRef} className="relative mx-auto inline-flex flex-col items-center">
      {/* Status pill badge */}
      <div
        ref={badgeRef}
        className="mb-[14px] inline-flex items-center gap-[8px] rounded-full border border-[#305CD8]/20 bg-white/85 px-[16px] py-[6px] shadow-[0_8px_24px_rgba(37,75,148,0.08)] backdrop-blur-sm"
      >
        <span className="h-[8px] w-[8px] rounded-full bg-yellow" />
        <span className="font-dm-sans text-[13px] font-semibold tracking-[0.02em] text-navy lg:text-[14px]">
          Error 404 — Page Not Found
        </span>
      </div>

      {/* Giant gradient 404 display */}
      <div
        ref={codeRef}
        aria-hidden="true"
        className="select-none bg-gradient-to-r from-[#092856] via-[#305CD8] to-[#903DD1] bg-clip-text font-dm-sans text-[104px] font-bold leading-[0.95] tracking-[-0.04em] text-transparent sm:text-[140px] lg:text-[180px]"
      >
        404
      </div>
    </div>
  );
}
