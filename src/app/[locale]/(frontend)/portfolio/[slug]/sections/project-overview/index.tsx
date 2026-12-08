"use client";

/**
 * Project Overview Section
 *
 * Two-column case study insight section matching Figma node 68297:36357:
 * - Left column (`464fr`): Display H3 insight heading with GSAP blur + slide reveal
 * - Right column (`776fr`): Narrative paragraphs + 4-row project metadata table
 * - Scroll-triggered stagger animations with full `gsap.context()` cleanup
 */

import React, { useEffect, useRef } from "react";
import {
  gsap,
  ScrollTrigger,
  animateTextReveal,
  animateStagger,
} from "@/lib/animations/gsap";
import { ProjectMetadataTable } from "./components/ProjectMetadataTable";
import type { ProjectOverviewData } from "../../types";

interface ProjectOverviewSectionProps {
  data: ProjectOverviewData;
}

export default function ProjectOverviewSection({
  data,
}: ProjectOverviewSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);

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
          "[data-overview-paragraph]"
        );
        if (paragraphs.length) {
          gsap.set(paragraphs, { opacity: 0, y: 24 });
          ScrollTrigger.create({
            trigger: copyRef.current,
            start: "top 82%",
            once: true,
            onEnter: () => {
              self.add(() => {
                animateStagger(copyRef.current!, "[data-overview-paragraph]", {
                  duration: 0.75,
                  stagger: 0.1,
                  ease: "power3.out",
                });
              });
            },
          });
        }
      }

      if (!prefersReducedMotion && tableRef.current) {
        const rows = tableRef.current.querySelectorAll("[data-overview-row]");
        if (rows.length) {
          gsap.set(rows, { opacity: 0, y: 20 });
          ScrollTrigger.create({
            trigger: tableRef.current,
            start: "top 85%",
            once: true,
            onEnter: () => {
              self.add(() => {
                animateStagger(tableRef.current!, "[data-overview-row]", {
                  duration: 0.65,
                  stagger: 0.08,
                  ease: "power3.out",
                });
              });
            },
          });
        }
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-[60px] lg:py-[100px]">
      <div className="container max-w-[1368px]">
        <div className="grid grid-cols-1 gap-[24px] lg:grid-cols-[minmax(0,464fr)_minmax(0,776fr)] lg:gap-x-[80px]">
          <div>
            <h2
              ref={headingRef}
              className="font-dm-sans text-[32px] font-bold leading-[1.2] -tracking-[0.03em] text-navy lg:text-title-2"
            >
              {data.heading}
            </h2>
          </div>

          <div className="space-y-[32px] lg:space-y-[80px]">
            <div ref={copyRef} className="space-y-[16px]">
              {data.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  data-overview-paragraph=""
                  className="font-manrope text-body-base text-secondary"
                >
                  {paragraph}
                </p>
              ))}
              {data.deliverables && data.deliverables.length > 0 && (
                <div
                  data-overview-paragraph=""
                  className="pt-4"
                >
                  <p className="mb-3 font-manrope text-[14px] font-bold uppercase tracking-wide text-navy">
                    Deliverables
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {data.deliverables.map((deliverable, idx) => (
                      <li
                        key={`${deliverable}-${idx}`}
                        className="rounded-full border border-[#E5E9F5] bg-[#F5F7FC] px-3.5 py-1.5 font-manrope text-[14px] font-medium text-navy"
                      >
                        {deliverable}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {data.metadata.length > 0 && (
              <ProjectMetadataTable ref={tableRef} items={data.metadata} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
