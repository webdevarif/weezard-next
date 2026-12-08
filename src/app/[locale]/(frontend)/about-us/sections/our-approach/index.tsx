"use client";

/**
 * Our Approach Section
 *
 * Matches Figma node `64998:9484` ("step by step"):
 * - Full-bleed dark navy (`#092856`) band with centered heading & description
 * - 5-step process grid with alternating top/bottom inner step cards
 * - Scroll-driven progress bar and staggered card reveal via `animateScrollTimeline`
 */

import React, { useEffect, useRef } from "react";
import { gsap, animateScrollTimeline, animateTextReveal } from "@/lib/animations/gsap";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselDots,
} from "@/app/[locale]/components/ui/carousel";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";
import PlanningIcon from "./assets/step-1-planning.svg";
import DesignIcon from "./assets/step-2-design.svg";
import DevelopmentIcon from "./assets/step-3-development.svg";
import LaunchIcon from "./assets/step-4-launch.svg";
import OptimizationIcon from "./assets/step-5-optimization.svg";
import ConnectorUp from "./assets/connector-up.svg";
import ConnectorDown from "./assets/connector-down.svg";
import { ApproachStepCard } from "./components/ApproachStepCard";
import type { ApproachStep } from "./types";

const APPROACH_STEPS: ApproachStep[] = [
  {
    stepLabel: "step 1",
    title: "Discovery & Planning",
    icon: PlanningIcon,
    titlePosition: "top",
    connector: ConnectorUp,
  },
  {
    stepLabel: "step 2",
    title: "Design & Feedback",
    icon: DesignIcon,
    titlePosition: "bottom",
    connector: ConnectorDown,
  },
  {
    stepLabel: "step 3",
    title: "Development & Review",
    icon: DevelopmentIcon,
    titlePosition: "top",
    connector: ConnectorUp,
  },
  {
    stepLabel: "step 4",
    title: "Launch & Support",
    icon: LaunchIcon,
    titlePosition: "bottom",
    connector: ConnectorDown,
  },
  {
    stepLabel: "step 5",
    title: "Ongoing Optimization",
    icon: OptimizationIcon,
    titlePosition: "top",
    connector: ConnectorUp,
  },
];

export interface OurApproachSectionProps {
  title?: string;
  description?: string;
  steps?: {
    step?: string | number;
    title: string;
    description?: string;
    image?: string;
  }[];
}

export default function OurApproachSection({
  title = "Our Approach",
  description = "We follow a process that puts your needs first—understanding your business, designing for your audience, and developing smart, scalable solutions.",
  steps,
}: OurApproachSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);

  const resolvedSteps: ApproachStep[] =
    steps && steps.length > 0
      ? steps.map((item, idx) => {
          const fallback = APPROACH_STEPS[idx % APPROACH_STEPS.length];
          return {
            stepLabel:
              item.step !== undefined && item.step !== ""
                ? typeof item.step === "number"
                  ? `step ${item.step}`
                  : String(item.step)
                : `step ${idx + 1}`,
            title: item.title,
            icon: item.image || fallback.icon,
            titlePosition: idx % 2 === 0 ? "top" : "bottom",
            connector: fallback.connector,
          };
        })
      : APPROACH_STEPS;

  useEffect(() => {
    const headerCtx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, { scrollTrigger: true });
      }
      if (descRef.current) {
        animateTextReveal(descRef.current, { scrollTrigger: true, delay: 0.1 });
      }
    }, sectionRef);

    let timelineCtx: gsap.Context | undefined;
    if (timelineRef.current) {
      timelineCtx = animateScrollTimeline(
        timelineRef.current,
        progressLineRef.current,
        ".approach-step-card"
      );
    }

    return () => {
      headerCtx.revert();
      timelineCtx?.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-navy py-[64px] text-white lg:py-[120px]"
    >
      <div className="container">
        <div className="mx-auto mb-[36px] text-left lg:text-center lg:mb-[50px]">
          <h2
            ref={titleRef}
            className="font-dm-sans text-[32px] font-bold leading-[45px] tracking-[-0.02em] text-white lg:text-title-2"
          >
            {title}
          </h2>
          <div ref={descRef} className="mx-auto mt-[16px] w-full text-left lg:text-center">
            <ExpandableParagraph
              text={description}
              lines={3}
              variant="yellow"
              align="left"
              className="text-left lg:text-center font-manrope text-[16px] font-normal leading-[1.55] text-white/90 lg:text-heading-2"
            />
          </div>
        </div>

        {/* Mobile & Tablet Horizontal Carousel matching Figma 65006:4686 */}
        <div className="lg:hidden">
          <Carousel opts={{ align: "start", loop: false }} className="w-full">
            <CarouselContent className="-ml-4">
              {resolvedSteps.map((step, index) => (
                <CarouselItem
                  key={`${step.stepLabel}-${index}`}
                  className="basis-[72%] pl-4 sm:basis-[48%]"
                >
                  <ApproachStepCard step={step} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselDots className="mt-[24px] gap-[10px] py-0 [&>button]:size-[12px] [&>button]:border-0 [&>button]:bg-[#D9D9D9] [&>button[aria-selected='true']]:bg-blue" />
          </Carousel>
        </div>

        {/* Desktop 5-Column Scroll Timeline */}
        <div ref={timelineRef} className="relative hidden lg:block">
          {/* Scroll-linked progress line across desktop steps */}
          <div className="mb-[20px] h-[2px] w-full overflow-hidden rounded-full bg-white/10">
            <div
              ref={progressLineRef}
              className="h-full w-full bg-gradient-to-r from-blue via-purple to-yellow"
            />
          </div>

          <div className="grid grid-cols-5 gap-[20px]">
            {resolvedSteps.map((step, index) => (
              <ApproachStepCard key={`${step.stepLabel}-${index}`} step={step} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
