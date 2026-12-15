"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { StrategyCard } from "./StrategyCard";
import { StepNode } from "./StepNode";
import { StepIcon } from "./StepIcon";
import { StrategyStepItem } from "../data/strategySteps";
import { animateScrollTimeline } from "@/lib/animations/gsap";

interface StrategyRoadmapProps {
  steps: StrategyStepItem[];
}

/**
 * StrategyRoadmap Component
 *
 * Strict Figma Pixel-Perfect Implementation of Frame 1686558377:
 * - Desktop Canvas: Exactly 1320px width x 368px height
 * - Uses clean, semantic SVG names:
 *   - connector-step-1-to-2.svg, connector-step-2-to-3.svg, connector-step-3-to-4.svg, connector-step-4-to-5.svg
 *   - stem-down-connector.svg, stem-up-connector.svg
 * - Layer 3 GSAP `animateScrollTimeline` draws horizontal connector track & staggers steps on scroll
 * - Fully responsive on mobile & tablet
 */
export const StrategyRoadmap: React.FC<StrategyRoadmapProps> = ({ steps }) => {
  const desktopTimelineRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!desktopTimelineRef.current) return;
    const ctx = animateScrollTimeline(
      desktopTimelineRef.current,
      progressLineRef.current,
      ".strategy-step-item"
    );

    return () => ctx.revert();
  }, []);

  if (!steps || steps.length < 5) return null;

  return (
    <div className="w-full">
      {/* ============================================================== */}
      {/* 1. DESKTOP VIEW (Pixel-Perfect 1320px Canvas Layout >= 1024px) */}
      {/* ============================================================== */}
      <div
        ref={desktopTimelineRef}
        className="hidden lg:block relative w-[1320px] h-[368px] mx-auto select-none"
      >
        {/* Scroll-linked timeline progress accent behind connectors */}
        <div
          ref={progressLineRef}
          className="absolute left-[88px] top-[183px] w-[980px] h-[2px] rounded-full bg-gradient-to-r from-[#305CD8]/40 via-[#903DD1]/40 to-[#1AADFE]/40 pointer-events-none"
          aria-hidden="true"
        />

        {/* Horizontal Dashed Arrow Connectors between Nodes */}
        {/* Connector 1 -> 2 (X: 88px, Y: 177px, width: 179px) */}
        <div className="absolute left-[88px] top-[177px] w-[179px] h-[15px] pointer-events-none">
          <Image
            src="/services/digital-marketing/recent-projects/connector-step-1-to-2.svg"
            alt="Connector 1-2"
            width={180}
            height={15}
            className="w-full h-auto"
          />
        </div>

        {/* Connector 2 -> 3 (X: 355px, Y: 177px, width: 179px) */}
        <div className="absolute left-[355px] top-[177px] w-[179px] h-[15px] pointer-events-none">
          <Image
            src="/services/digital-marketing/recent-projects/connector-step-2-to-3.svg"
            alt="Connector 2-3"
            width={180}
            height={15}
            className="w-full h-auto"
          />
        </div>

        {/* Connector 3 -> 4 (X: 622px, Y: 177px, width: 179px) */}
        <div className="absolute left-[622px] top-[177px] w-[179px] h-[15px] pointer-events-none">
          <Image
            src="/services/digital-marketing/recent-projects/connector-step-3-to-4.svg"
            alt="Connector 3-4"
            width={180}
            height={15}
            className="w-full h-auto"
          />
        </div>

        {/* Connector 4 -> 5 (X: 889px, Y: 177px, width: 179px) */}
        <div className="absolute left-[889px] top-[177px] w-[179px] h-[15px] pointer-events-none">
          <Image
            src="/services/digital-marketing/recent-projects/connector-step-4-to-5.svg"
            alt="Connector 4-5"
            width={180}
            height={15}
            className="w-full h-auto"
          />
        </div>

        {/* --- STEP 1: Discovery & Audit (Bottom Card) --- */}
        <div className="strategy-step-item">
          <div className="absolute left-[30px] top-[128px]">
            <StepNode
              stepNumber={steps[0].stepNumber}
              stepLabel={steps[0].stepLabel}
              position="bottom"
            />
          </div>
          <div className="absolute left-[56px] top-[213px] w-[7px] h-[40px] pointer-events-none">
            <Image
              src="/services/digital-marketing/recent-projects/stem-down-connector.svg"
              alt="Stem 1"
              width={7}
              height={44}
              className="w-full h-full"
            />
          </div>
          <div className="absolute left-[0px] top-[248px]">
            <StrategyCard
              stepNumber={steps[0].stepNumber}
              title={steps[0].title}
              bgColor={steps[0].bgColor}
              waveColor={steps[0].waveColor}
            />
          </div>
        </div>

        {/* --- STEP 2: Strategy Planning (Top Card) --- */}
        <div className="strategy-step-item">
          <div className="absolute left-[267px] top-[0px]">
            <StrategyCard
              stepNumber={steps[1].stepNumber}
              title={steps[1].title}
              bgColor={steps[1].bgColor}
              waveColor={steps[1].waveColor}
            />
          </div>
          <div className="absolute left-[325px] top-[115px] w-[7px] h-[40px] pointer-events-none">
            <Image
              src="/services/digital-marketing/recent-projects/stem-up-connector.svg"
              alt="Stem 2"
              width={7}
              height={44}
              className="w-full h-full"
            />
          </div>
          <div className="absolute left-[299px] top-[155px]">
            <StepNode
              stepNumber={steps[1].stepNumber}
              stepLabel={steps[1].stepLabel}
              position="top"
            />
          </div>
        </div>

        {/* --- STEP 3: Content & Campaign Creation (Bottom Card) --- */}
        <div className="strategy-step-item">
          <div className="absolute left-[564px] top-[128px]">
            <StepNode
              stepNumber={steps[2].stepNumber}
              stepLabel={steps[2].stepLabel}
              position="bottom"
            />
          </div>
          <div className="absolute left-[590px] top-[213px] w-[7px] h-[40px] pointer-events-none">
            <Image
              src="/services/digital-marketing/recent-projects/stem-down-connector.svg"
              alt="Stem 3"
              width={7}
              height={44}
              className="w-full h-full"
            />
          </div>
          <div className="absolute left-[534px] top-[248px]">
            <StrategyCard
              stepNumber={steps[2].stepNumber}
              title={steps[2].title}
              bgColor={steps[2].bgColor}
              waveColor={steps[2].waveColor}
            />
          </div>
        </div>

        {/* --- STEP 4: Execution & Monitoring (Top Card) --- */}
        <div className="strategy-step-item">
          <div className="absolute left-[801px] top-[0px]">
            <StrategyCard
              stepNumber={steps[3].stepNumber}
              title={steps[3].title}
              bgColor={steps[3].bgColor}
              waveColor={steps[3].waveColor}
            />
          </div>
          <div className="absolute left-[860px] top-[115px] w-[7px] h-[40px] pointer-events-none">
            <Image
              src="/services/digital-marketing/recent-projects/stem-up-connector.svg"
              alt="Stem 4"
              width={7}
              height={44}
              className="w-full h-full"
            />
          </div>
          <div className="absolute left-[834px] top-[155px]">
            <StepNode
              stepNumber={steps[3].stepNumber}
              stepLabel={steps[3].stepLabel}
              position="top"
            />
          </div>
        </div>

        {/* --- STEP 5: Reporting & Optimization (Bottom Card) --- */}
        <div className="strategy-step-item">
          <div className="absolute left-[1099px] top-[128px]">
            <StepNode
              stepNumber={steps[4].stepNumber}
              stepLabel={steps[4].stepLabel}
              position="bottom"
            />
          </div>
          <div className="absolute left-[1125px] top-[213px] w-[7px] h-[40px] pointer-events-none">
            <Image
              src="/services/digital-marketing/recent-projects/stem-down-connector.svg"
              alt="Stem 5"
              width={7}
              height={44}
              className="w-full h-full"
            />
          </div>
          <div className="absolute left-[1068px] top-[248px]">
            <StrategyCard
              stepNumber={steps[4].stepNumber}
              title={steps[4].title}
              bgColor={steps[4].bgColor}
              waveColor={steps[4].waveColor}
            />
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. MOBILE & TABLET HORIZONTAL ROADMAP (< 1024px, Figma 64946:6056) */}
      {/* ============================================================== */}
      <div className="lg:hidden flex gap-[16px] overflow-x-auto px-4 -mx-4 pt-[12px] -mt-[12px] pb-[12px] -mb-[12px] snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {steps.map((step, idx) => (
          <div
            key={step.id}
            className="w-[200px] shrink-0 snap-start flex flex-col gap-[13px]"
          >
            {/* Top Row: 50x50 Icon + STEP Pill + Dashed Arrow Connector */}
            <div className="flex items-center w-full h-[50px]">
              <div className="w-[50px] h-[50px] flex items-center justify-center flex-shrink-0">
                <StepIcon
                  stepNumber={step.stepNumber}
                  className="scale-[0.86] origin-center"
                />
              </div>
              <div className="ml-[1px] inline-flex items-center justify-center px-[10px] py-[5px] rounded-full bg-[#D9E3FD] h-[27px] min-w-[62px] flex-shrink-0">
                <span className="font-dm-sans font-semibold text-[14px] leading-[17px] text-[#305CD8] uppercase tracking-wide whitespace-nowrap">
                  {step.stepLabel}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className="flex-1 min-w-[60px] flex items-center pl-1.5 pointer-events-none">
                  <svg
                    viewBox="0 0 86 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-[12px]"
                    aria-hidden="true"
                  >
                    <line
                      x1="0"
                      y1="6"
                      x2="82"
                      y2="6"
                      stroke="#305CD8"
                      strokeOpacity="0.85"
                      strokeWidth="1.5"
                      strokeDasharray="6 6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M78 1.5L83.5 6L78 10.5"
                      stroke="#305CD8"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </div>

            {/* Step Card (200x120px) */}
            <StrategyCard
              stepNumber={step.stepNumber}
              title={step.title}
              bgColor={step.bgColor}
              waveColor={step.waveColor}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default StrategyRoadmap;
