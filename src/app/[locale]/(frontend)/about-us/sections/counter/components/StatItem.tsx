"use client";

/**
 * Stat Item Component
 *
 * Renders an individual KPI block inside the Counter banner:
 * - Left vertical yellow accent bar (4px x 80px)
 * - Large bold numeric headline animated on scroll via `animateCounter`
 * - Medium weight description label below
 */

import React, { useEffect, useRef } from "react";
import { gsap, animateCounter } from "@/lib/animations/gsap";
import type { CounterMetric } from "../types";

interface StatItemProps {
  metric: CounterMetric;
}

export function StatItem({ metric }: StatItemProps) {
  const numberRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!numberRef.current) return;

    const ctx = gsap.context(() => {
      animateCounter(numberRef.current!, metric.value, {
        duration: 1.8,
        prefix: metric.prefix ?? "",
        suffix: metric.suffix ?? "",
        decimals: metric.decimals ?? 0,
      });
    }, numberRef);

    return () => ctx.revert();
  }, [metric.decimals, metric.prefix, metric.suffix, metric.value]);

  return (
    <div className="flex items-center gap-[16px] lg:gap-[20px]">
      {/* Vertical yellow accent bar matching Figma 4x80 Rectangle */}
      <span
        aria-hidden="true"
        className="h-[64px] w-[4px] shrink-0 bg-yellow lg:h-[80px]"
      />

      <div className="flex flex-col gap-[4px]">
        <div
          ref={numberRef}
          className="font-dm-sans text-[34px] font-bold leading-[1.15] text-white sm:text-[40px] lg:text-[48px] lg:leading-[54px]"
        >
          {metric.prefix ?? ""}
          {metric.value.toLocaleString()}
          {metric.suffix ?? ""}
        </div>
        <p className="font-manrope text-[15px] font-medium leading-[1.45] text-white/95 lg:text-[18px] lg:leading-[27px]">
          {metric.label}
        </p>
      </div>
    </div>
  );
}
