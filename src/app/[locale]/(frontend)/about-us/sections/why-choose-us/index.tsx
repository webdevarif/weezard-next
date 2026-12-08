"use client";

/**
 * Why Small Businesses Choose Us Section
 *
 * Matches Figma node `64997:9369` ("why Choose Us"):
 * - Left column: section title, description, 4 differentiator checklist items, and CTA button
 * - Right column: layered two-image collage with decorative geometric accents
 */

import React, { useEffect, useRef } from "react";
import { GoArrowUpRight } from "react-icons/go";
import { Button } from "@/app/[locale]/components/ui/button";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";
import { Link } from "@/lib/i18n/routing";
import { gsap, animateTextReveal } from "@/lib/animations/gsap";
import { FeatureChecklist } from "./components/FeatureChecklist";
import { ChooseUsVisual } from "./components/ChooseUsVisual";
import type { ChooseUsFeature } from "./types";

const CHOOSE_US_FEATURES: ChooseUsFeature[] = [
  { id: "tailored", label: "Tailored services, not templates" },
  { id: "communication", label: "Clear communication" },
  { id: "scalable", label: "Scalable as you grow" },
  { id: "white-label", label: "Fully white-label options" },
];

export interface AboutWhyChooseUsProps {
  title?: string;
  description?: string;
  features?: { title: string; description?: string }[];
}

export default function WhyChooseUsSection({
  title = "Why Small Businesses Choose Us",
  description = "Small businesses choose Weezard because we speak their language, respect their budget, and focus on real outcomes. We’re fast, friendly, and flexible—delivering agency-level quality without the stress or big agency price tag.",
  features,
}: AboutWhyChooseUsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);

  const resolvedFeatures: ChooseUsFeature[] =
    features && features.length > 0
      ? features.map((item, idx) => ({
          id: `feature-${idx}`,
          label: item.title,
        }))
      : CHOOSE_US_FEATURES;

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, { scrollTrigger: true });
      }
      if (descRef.current) {
        animateTextReveal(descRef.current, { scrollTrigger: true, delay: 0.1 });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-[56px] lg:py-[120px]"
    >
      <div className="container">
        <div className="grid grid-cols-1 items-center gap-x-[24px] gap-y-[40px] lg:grid-cols-[536px_1fr]">
          <div>
            <h2
              ref={titleRef}
              className="mb-[16px] font-dm-sans text-[32px] font-bold leading-[1.2] tracking-[-0.02em] text-navy lg:text-title-2"
            >
              {title}
            </h2>

            <div ref={descRef} className="mb-[32px] lg:mb-[40px]">
              <ExpandableParagraph
                text={description}
                lines={3}
                variant="blue"
                align="left"
                className="font-manrope text-[16px] font-normal leading-[1.55] text-secondary lg:text-heading-2"
              />
            </div>

            <FeatureChecklist features={resolvedFeatures} />

            <Button
              variant="default"
              size="lg"
              className="h-[54px] w-full rounded-full bg-blue px-[27px] font-dm-sans text-[16px] font-semibold leading-[20px] text-white shadow-[0_9px_45px_rgba(0,100,210,0.37)] transition-colors hover:bg-blue/90 sm:h-[60px] sm:w-auto"
              asChild
            >
              <Link href="/contact-us">
                <span>Let&apos;s Talk About Your Business</span>
                <GoArrowUpRight className="!h-[22px] !w-[22px]" />
              </Link>
            </Button>
          </div>

          <ChooseUsVisual />
        </div>
      </div>
    </section>
  );
}
