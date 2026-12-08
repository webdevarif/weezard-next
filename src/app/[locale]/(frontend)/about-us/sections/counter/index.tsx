"use client";

/**
 * About Us Counter Banner Section
 *
 * Matches Figma node `64987:8634` ("Counter"):
 * - Blue rounded banner overlapping the bottom edge of the Hero section
 * - 4 key performance metrics with animated GSAP count-up on scroll
 */

import React, { useMemo } from "react";
import { StatItem } from "./components/StatItem";
import type { CounterMetric } from "./types";
import { parseStatCounterValue } from "@/lib/cms/page-adapters";

const COUNTER_METRICS: CounterMetric[] = [
  { value: 250, suffix: "%", label: "Avg Client Growth" },
  { value: 10, suffix: "+", label: "Countries Served" },
  { value: 2, suffix: " Weeks", label: "Avg Turnaround" },
  { value: 300, suffix: "+", label: "Projects Completed" },
];

export interface AboutCounterProps {
  metrics?: { label: string; value: string | number; suffix?: string }[];
}

export default function AboutCounter({ metrics }: AboutCounterProps) {
  const resolvedMetrics = useMemo<CounterMetric[]>(() => {
    if (!metrics || metrics.length === 0) {
      return COUNTER_METRICS;
    }
    return metrics.map((m) => {
      const parsed = parseStatCounterValue(m.value, m.suffix);
      return {
        value: parsed.targetValue,
        prefix: parsed.prefix,
        suffix: parsed.suffix,
        decimals: parsed.decimals,
        label: m.label,
      };
    });
  }, [metrics]);

  return (
    <section className="relative z-10 -mt-[103px] lg:-mt-[43px]">
      <div className="container">
        <div className="rounded-[10px] bg-blue px-[20px] py-[44px] shadow-[0_20px_50px_rgba(48,92,216,0.18)] sm:px-[40px] lg:rounded-[8px] lg:px-[60px] lg:py-[50px]">
          <div className="grid grid-cols-2 gap-x-[24px] gap-y-[30px] lg:grid-cols-4 lg:gap-[40px] xl:gap-[72px]">
            {resolvedMetrics.map((metric, index) => (
              <StatItem key={`${metric.label}-${index}`} metric={metric} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
