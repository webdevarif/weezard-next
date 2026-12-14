/**
 * MobileStatsTree Component
 *
 * Mobile-only (< 768px) metric tree diagram matching Figma node `64673:9486` ("Group 1413375595").
 * Renders 6 glass-gradient stat cards arranged symmetrically around a central 6-branch SVG connector
 * tree that converges into the bottom "10+ Award" recognition pill (`64673:9417`).
 *
 * Responsive behavior:
 * - Fixed 389.23px x 318px internal coordinate space so card edges, typography, and SVG connector
 *   endpoints remain pixel-locked.
 * - Proportionally scales down on ultra-narrow viewports (< 410px) via `origin-top` transform
 *   without horizontal overflow or text wrapping.
 */

"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/animations/framer";

import YearsExperienceIcon from "../assets/years-experience.png";
import YearsExperienceMIcon from "../assets/years-experience-mobile-icon.png";
import SuccessProjectMIcon from "../assets/succuss-project-mobile-icon.png";
import ProfessionalTeamMIcon from "../assets/professional-team-mobile-icon.png";
import BGoalMIcon from "../assets/business-goal-mobile-icon.png";
import GYourBusinessMIcon from "../assets/growth-your-business-mobile-icon.png";
import AwardsBanner from "../assets/awards.svg";

export interface MobileStatsTreeProps {
  floatingMetrics?: { label: string; value: string | number; suffix?: string }[];
}

function findMetric(
  metrics: { label: string; value: string | number; suffix?: string }[] | undefined,
  keyword: string,
  fallbackValue: string,
  fallbackLabel: string
) {
  const match = metrics?.find((m) =>
    m.label.toLowerCase().includes(keyword.toLowerCase())
  );
  if (!match) {
    return { value: fallbackValue, label: fallbackLabel };
  }
  return {
    value: `${match.value}${match.suffix ?? ""}`,
    label: match.label || fallbackLabel,
  };
}

export const MobileStatsTree: React.FC<MobileStatsTreeProps> = ({
  floatingMetrics,
}) => {
  const { value: satisfactionValue, label: satisfactionLabel } = findMetric(
    floatingMetrics,
    "satisfaction",
    "95%",
    "Client satisfaction"
  );
  const { value: expValue, label: expLabel } = findMetric(
    floatingMetrics,
    "experience",
    "12+",
    "Year of Experience"
  );
  const { value: projectsValue, label: projectsLabel } = findMetric(
    floatingMetrics,
    "project",
    "700+",
    "successful project"
  );
  const { value: teamValue, label: teamLabel } = findMetric(
    floatingMetrics,
    "team",
    "70+",
    "professional team"
  );
  const { label: goalLabel } = findMetric(
    floatingMetrics,
    "goal",
    "Business goal",
    "Business goal"
  );
  const { value: growthValue, label: growthLabel } = findMetric(
    floatingMetrics,
    "growth",
    "Growth your Business",
    "Growth your Business"
  );
  const { value: awardValue, label: awardLabel } = findMetric(
    floatingMetrics,
    "award",
    "10+",
    "Award"
  );
  return (
    <div className="relative flex md:hidden justify-center pt-[30px] pb-[10px] w-full">
      {/* Height wrapper adjusts on narrow screens to match scaled canvas height without extra gap */}
      <div className="relative w-full max-w-[389.23px] h-[255px] min-[360px]:h-[280px] min-[415px]:h-[318px] flex justify-center">
        {/* Exact 389.23px x 318px Figma Frame (64673:9486) */}
        <div className="relative w-[389.23px] h-[318px] shrink-0 select-none origin-top scale-[0.76] min-[360px]:scale-[0.87] min-[415px]:scale-100">
          {/* ── Central 6-Branch Connector Tree (Figma 64673:9474..9485, r=20, strokeWidth=2) ── */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 389.23 318"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient
                id="mobile_tree_grad_down"
                x1="195"
                y1="22"
                x2="195"
                y2="252"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#305CD8" stopOpacity="1" />
                <stop offset="65%" stopColor="#6D7FE8" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#C7B0FE" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Row 1 Left (Vector 70 — 64673:9474) */}
            <path
              d="M135.5 22H175C186.046 22 195 30.9543 195 42V244.5"
              stroke="url(#mobile_tree_grad_down)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Row 1 Right (Vector 71 — 64673:9481) */}
            <path
              d="M255 22H215C203.954 22 195 30.9543 195 42V251.5"
              stroke="url(#mobile_tree_grad_down)"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Row 2 Left (Vector 72 — 64673:9482) */}
            <path
              d="M159 112H175C186.046 112 195 120.954 195 132V252"
              stroke="url(#mobile_tree_grad_down)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Row 2 Right (Vector 73 — 64673:9483) */}
            <path
              d="M238 112H215C203.954 112 195 120.954 195 132V252"
              stroke="url(#mobile_tree_grad_down)"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Row 3 Left (Vector 74 — 64673:9484) */}
            <path
              d="M154 188H175C186.046 188 195 196.954 195 208V251.5"
              stroke="url(#mobile_tree_grad_down)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Row 3 Right (Vector 75 — 64673:9485) */}
            <path
              d="M236 188H215C203.954 188 195 196.954 195 208V252"
              stroke="url(#mobile_tree_grad_down)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          {/* ── ROW 1 LEFT — 95% CLIENT SATISFACTION (64673:9375) ── */}
          <motion.div
            variants={fadeInUp}
            className="absolute left-0 top-0 z-[1] flex items-center gap-[7px] w-[135.5px] h-[52px] p-[6px] rounded-[4.08px] bg-[linear-gradient(301.37deg,#305CD8_-71.49%,rgba(48,92,216,0)_42.23%)] shadow-[0px_-8.16px_10.2px_rgba(46,104,253,0.04),-10.2px_10.2px_15.3px_rgba(46,104,253,0.08)]"
          >
            <Image
              src={YearsExperienceIcon}
              alt="Client satisfaction"
              className="w-[30.5px] h-[37.43px] object-contain shrink-0"
            />
            <div className="flex flex-col gap-[1px] min-w-0">
              <div className="font-dm-sans font-bold text-[18px] leading-[27px] tracking-[-0.02em] text-[#092856]">
                {satisfactionValue}
              </div>
              <div className="font-manrope font-bold text-[8px] leading-[12px] uppercase text-[#495162] truncate">
                {satisfactionLabel}
              </div>
            </div>
          </motion.div>

          {/* ── ROW 1 RIGHT — 12+ YEAR OF EXPERIENCE (64673:9381) ── */}
          <motion.div
            variants={fadeInUp}
            className="absolute left-[255px] top-0 z-[1] flex items-center gap-[7px] w-[132.5px] h-[52px] p-[6px] rounded-[4.08px] bg-[linear-gradient(63.24deg,#305CD8_-101.6%,rgba(48,92,216,0)_46.43%)] shadow-[0px_-8.16px_10.2px_rgba(46,104,253,0.04),-10.2px_10.2px_15.3px_rgba(46,104,253,0.08)]"
          >
            <Image
              src={YearsExperienceMIcon}
              alt="Year of Experience"
              className="w-[28.5px] h-[37.3px] object-contain shrink-0"
            />
            <div className="flex flex-col gap-[1px] min-w-0">
              <div className="font-dm-sans font-bold text-[18px] leading-[27px] tracking-[-0.02em] text-[#092856]">
                {expValue}
              </div>
              <div className="font-manrope font-bold text-[8px] leading-[12px] uppercase text-[#495162] truncate">
                {expLabel}
              </div>
            </div>
          </motion.div>

          {/* ── ROW 2 LEFT — 700+ SUCCESSFUL PROJECT (64673:9396) ── */}
          <motion.div
            variants={fadeInUp}
            className="absolute left-0 top-[84px] z-[1] flex items-center gap-[7.46px] w-[159.12px] h-[55.07px] p-[6px] rounded-[4.35px] bg-[linear-gradient(273.81deg,#305CD8_-90.69%,rgba(48,92,216,0)_24.7%)] shadow-[0px_-8.7px_10.88px_rgba(46,104,253,0.04),-10.88px_10.88px_16.32px_rgba(46,104,253,0.08)]"
          >
            <Image
              src={SuccessProjectMIcon}
              alt="successful project"
              className="w-[37.31px] h-[34.24px] object-contain shrink-0"
            />
            <div className="flex flex-col gap-[1.07px] min-w-0">
              <div className="font-dm-sans font-bold text-[18px] leading-[29px] tracking-[-0.02em] text-[#092856] truncate">
                {projectsValue}
              </div>
              <div className="font-manrope font-bold text-[8.53px] leading-[13px] uppercase text-[#495162] truncate">
                {projectsLabel}
              </div>
            </div>
          </motion.div>

          {/* ── ROW 2 RIGHT — 70+ PROFESSIONAL TEAM (64673:9402) ── */}
          <motion.div
            variants={fadeInUp}
            className="absolute left-[238px] top-[84px] z-[1] flex items-center gap-[7.46px] w-[151.23px] h-[55.07px] p-[6px] rounded-[4.35px] bg-[linear-gradient(75.84deg,#305CD8_-106.79%,rgba(48,92,216,0)_37.48%)] shadow-[0px_-8.7px_10.88px_rgba(46,104,253,0.04),-10.88px_10.88px_16.32px_rgba(46,104,253,0.08)]"
          >
            <Image
              src={ProfessionalTeamMIcon}
              alt="professional team"
              width={30}
              height={32}
              priority
              className="w-[29.42px] h-[31.69px] object-contain shrink-0"
            />
            <div className="flex flex-col gap-[1.07px] min-w-0">
              <div className="font-dm-sans font-bold text-[18px] leading-[29px] tracking-[-0.02em] text-[#092856] truncate">
                {teamValue}
              </div>
              <div className="font-manrope font-bold text-[8.53px] leading-[13px] uppercase text-[#495162] truncate">
                {teamLabel}
              </div>
            </div>
          </motion.div>

          {/* ── ROW 3 LEFT — BUSINESS GOAL (64673:9408) ── */}
          <motion.div
            variants={fadeInUp}
            className="absolute left-[20px] top-[167px] z-[1] flex items-center gap-[2.56px] w-[134.35px] h-[43.96px] p-[6px] rounded-[5.22px] bg-[linear-gradient(280.61deg,#305CD8_-41.32%,rgba(48,92,216,0)_27.54%)] shadow-[0px_-10.44px_13.05px_rgba(46,104,253,0.04),-13.05px_13.05px_19.58px_rgba(46,104,253,0.08)]"
          >
            <Image
              src={BGoalMIcon}
              alt="Business goal"
              className="w-[39.79px] h-[31.96px] object-contain shrink-0"
            />
            <div className="font-manrope font-bold text-[10.23px] leading-[15px] uppercase text-[#495162] whitespace-nowrap truncate">
              {goalLabel}
            </div>
          </motion.div>

          {/* ── ROW 3 RIGHT — GROWTH YOUR BUSINESS (64673:9387) ── */}
          <motion.div
            variants={fadeInUp}
            className="absolute left-[236px] top-[168px] z-[1] flex items-center gap-[2.4px] w-[131.17px] h-[41px] p-[6px] rounded-[4.9px] bg-[linear-gradient(74.29deg,#305CD8_-42.96%,rgba(48,92,216,0)_31.74%)] shadow-[0px_-9.79px_12.24px_rgba(46,104,253,0.04),-12.24px_12.24px_18.36px_rgba(46,104,253,0.08)]"
          >
            <Image
              src={GYourBusinessMIcon}
              alt="Growth your Business"
              priority
              className="w-[44.77px] h-[27.14px] object-contain shrink-0"
            />
            <div className="font-manrope font-bold text-[8.4px] leading-[14px] uppercase text-[#495162] line-clamp-2">
              {growthLabel || growthValue}
            </div>
          </motion.div>

          {/* ── BOTTOM AWARDS BADGE PILL (64673:9417) ── */}
          <div className="absolute top-[252px] left-1/2 -translate-x-1/2 z-[2]">
            <motion.div
              variants={fadeInUp}
              className="w-[258px] h-[66px] inline-flex items-center justify-between gap-[8px] py-[8px] px-[10px] rounded-[18px] bg-[linear-gradient(180deg,rgba(255,255,255,0)_7.89%,#FFFFFF_100%)] shadow-[0px_20px_60px_rgba(37,75,148,0.13)] whitespace-nowrap"
            >
              <Image
                src={AwardsBanner}
                className="w-[188px] h-[50px] shrink-0"
                alt="10+ Awards"
              />
              <div className="font-manrope font-bold text-[14px] leading-[1.15] tracking-[-0.01em] text-[#092856] shrink-0">
                {awardValue}
                <br />
                {awardLabel}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileStatsTree;
