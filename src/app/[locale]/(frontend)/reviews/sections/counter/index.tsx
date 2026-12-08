"use client";

/**
 * Reviews Counter Section
 *
 * Blue rounded metrics strip matching Figma node 68297:36654:
 * - Displays 4 headline performance stats with yellow vertical accent bars
 * - Layer 5 GSAP count-up via animateCounter on ScrollTrigger entrance
 * - Proper gsap.context() cleanup on unmount
 */

import React, { useEffect, useMemo, useRef } from "react";
import { gsap, animateCounter } from "@/lib/animations/gsap";
import { StatCard } from "./components/StatCard";
import { StatItem } from "./types";
import { parseStatCounterValue } from "@/lib/cms/page-adapters";

const COUNTER_STATS: StatItem[] = [
  {
    id: "client-growth",
    targetValue: 250,
    suffix: "%",
    initialDisplay: "250%",
    label: "Avg Client Growth",
  },
  {
    id: "countries-served",
    targetValue: 10,
    suffix: "+",
    initialDisplay: "10+",
    label: "Countries Served",
  },
  {
    id: "avg-turnaround",
    targetValue: 2,
    suffix: " Weeks",
    initialDisplay: "2 Weeks",
    label: "Avg Turnaround",
  },
  {
    id: "projects-completed",
    targetValue: 300,
    suffix: "+",
    initialDisplay: "300+",
    label: "Projects Completed",
  },
];

export interface ReviewsCounterSectionProps {
  metrics?: { label: string; value: string | number; suffix?: string }[];
}

/**
 * Counter metrics banner for the Reviews page.
 */
export default function ReviewsCounterSection({
  metrics,
}: ReviewsCounterSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const counterRefs = useRef<Array<HTMLDivElement | null>>([]);

  const resolvedStats = useMemo<StatItem[]>(() => {
    if (!metrics || metrics.length === 0) {
      return COUNTER_STATS;
    }
    return metrics.map((m, idx) => {
      const parsed = parseStatCounterValue(m.value, m.suffix);
      return {
        id: `cms-stat-${idx}`,
        targetValue: parsed.targetValue,
        prefix: parsed.prefix,
        suffix: parsed.suffix,
        decimals: parsed.decimals,
        initialDisplay: parsed.display,
        label: m.label,
      };
    });
  }, [metrics]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      resolvedStats.forEach((stat, index) => {
        const el = counterRefs.current[index];
        if (el) {
          animateCounter(el, stat.targetValue, {
            duration: 1.8,
            prefix: stat.prefix ?? "",
            suffix: stat.suffix,
            decimals: stat.decimals ?? 0,
          });
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [resolvedStats]);

  return (
    <section ref={sectionRef} className="relative z-10 -mt-[103px] lg:mt-0 lg:pt-[100px]">
      <div className="container max-w-[1320px]">
        <div className="bg-blue rounded-[10px] lg:rounded-[8px] py-[50px] px-[20px] sm:py-[44px] sm:px-[40px] lg:py-[50px] lg:px-[60px]">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-[30px] gap-x-[16px] sm:gap-x-[32px] xl:gap-x-[60px] items-center">
            {resolvedStats.map((stat, index) => (
              <StatCard
                key={stat.id}
                stat={stat}
                counterRef={(el) => {
                  counterRefs.current[index] = el;
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
