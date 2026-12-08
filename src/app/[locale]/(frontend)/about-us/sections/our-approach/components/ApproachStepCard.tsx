"use client";

/**
 * Approach Step Card Component
 *
 * Renders an individual step card inside the "Our Approach" 5-step process grid:
 * - Alternating top/bottom placement of the title box (`#0A2662`) matching Figma
 * - Step badge pill (`step 1`..`step 5`), translucent step icon, and curved dashed connector
 * - Subtle directional cyan/blue gradient border and pointer tilt hover effect
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { gsap, animateCardTilt } from "@/lib/animations/gsap";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import type { ApproachStep } from "../types";

interface ApproachStepCardProps {
  step: ApproachStep;
}

export function ApproachStepCard({ step }: ApproachStepCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isTitleTop = step.titlePosition === "top";

  useEffect(() => {
    if (!cardRef.current) return;

    let cleanupTilt: (() => void) | undefined;
    const ctx = gsap.context(() => {
      cleanupTilt = animateCardTilt(cardRef.current!, {
        maxTilt: 4,
        scale: 1.02,
      });
    }, cardRef);

    return () => {
      cleanupTilt?.();
      ctx.revert();
    };
  }, []);

  const titleBox = (
    <div className="relative z-10 flex min-h-[84px] w-full items-center justify-start rounded-[8px] bg-[#0A2662] px-[14px] py-[10px] text-left shadow-[0_6px_20px_rgba(0,0,0,0.16)]">
      <h3 className="font-dm-sans text-[20px] font-normal leading-[1.32] text-white xl:text-[24px] xl:leading-[32px]">
        {step.title}
      </h3>
    </div>
  );

  const isStringUrlIcon =
    typeof step.icon === "string" &&
    (step.icon.startsWith("https://") ||
      step.icon.startsWith("http://") ||
      step.icon.startsWith("/"));

  const connectorVisual = (
    <div className="relative h-[120px] w-full select-none">
      {/* Centered translucent step icon */}
      <div className="mx-auto flex h-[40px] w-[40px] items-center justify-center opacity-50 transition-opacity duration-300 group-hover:opacity-90">
        {isStringUrlIcon ? (
          <SafeMediaImage
            asset={{ secureUrl: step.icon as string, altText: step.title }}
            alt={step.title}
            width={40}
            height={40}
            className="h-[40px] w-[40px] object-contain"
          />
        ) : typeof step.icon !== "string" ? (
          <Image
            src={step.icon}
            alt={step.title}
            width={40}
            height={40}
            className="h-[40px] w-[40px] object-contain"
          />
        ) : null}
      </div>

      {/* Curved dashed gradient arrow */}
      <div className="pointer-events-none mx-auto mt-[-5px] flex justify-center pl-[20px]">
        <Image
          src={step.connector}
          alt=""
          width={133}
          height={81}
          className="h-auto w-[124px] xl:w-[130px]"
        />
      </div>

      {/* Step badge pill positioned at the top-left origin of the connector curve */}
      <span className="absolute left-[4px] top-[8px] inline-flex items-center justify-center rounded-full bg-navy px-[10px] py-[5px] font-dm-sans text-[14px] font-semibold leading-[17px] text-yellow shadow-sm">
        {step.stepLabel}
      </span>
    </div>
  );

  return (
    <div
      ref={cardRef}
      className={cn(
        "approach-step-card group relative flex h-[280px] flex-col justify-between overflow-hidden rounded-[10px] p-[20px] transition-transform duration-300 sm:h-[300px]",
        isTitleTop
          ? "border-b border-r border-solid border-[#00E5FF]/35"
          : "border-r border-t border-solid border-[#00E5FF]/35"
      )}
      style={{
        backgroundColor: "#092856",
        backgroundImage:
          "linear-gradient(180deg, rgba(48, 92, 216, 0.58) 0%, rgba(48, 92, 216, 0) 100%)",
      }}
    >
      {isTitleTop ? (
        <>
          {titleBox}
          {connectorVisual}
        </>
      ) : (
        <>
          {connectorVisual}
          {titleBox}
        </>
      )}
    </div>
  );
}
