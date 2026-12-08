"use client";

/**
 * HeroActionButtons Component
 *
 * Modular CTA pill button group for the Home Page Hero Banner section,
 * matching Figma specifications 1:1 across Desktop, Tablet, and Mobile:
 * - Desktop (`Homepage` 62818:1348 -> `Frame 1413374833` I65088:12724;65088:12167):
 *   - Horizontal single-row layout (`NO_WRAP`, gap 20px, total 582x60 at 2xl)
 *   - Primary ("Audit Your Website for Free", I65088:12724;65088:12168):
 *     height 60px, pad 18px 27px, gap 5px, #305CD8 fill, 0 9px 45px rgba(0,100,210,0.37) shadow,
 *     DM Sans 16px/600/20px (-0.01em), white text, hover #903DD1 ($Hover, 2022:3929)
 *   - Secondary ("Book a Free Consultation", I65088:12724;65088:12169):
 *     height 60px, pad 18px 27px, gap 5px, transparent fill, 1px solid #092856 border,
 *     DM Sans 16px/600/20px (-0.01em), #092856 text, hover #903DD1 ($Hover, 2022:3929)
 * - Mobile (`Mobile` 64673:9233 -> `Frame 1686558053` 64673:9467):
 *   - Vertical full-width stack (gap 12px), height 48px, pad 12px 24px, DM Sans 14px/500/24px
 */

import React from "react";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/animations/framer";
import { Link } from "@/lib/i18n/routing";
import { useConsultationModal } from "@/app/[locale]/components/ui/ConsultationModal";

export interface HeroActionButtonsProps {
  /** Optional ref attached to the primary CTA wrapper for GSAP magnetic hover choreography */
  primaryCtaRef?: React.RefObject<HTMLDivElement | null>;
  /** Label for the primary CTA button */
  primaryLabel?: string;
  /** Destination route for the primary audit button */
  primaryHref?: string;
  /** Label for the secondary CTA button */
  secondaryLabel?: string;
  /** Destination route for the secondary consultation button */
  secondaryHref?: string;
}

/**
 * Exact Figma `arrow-narrow-up-right` icon (Node 2054:1295)
 * 24x24 frame with 12x12 diagonal arrow vector (`M6 18L18 6M18 6H10M18 6V14`),
 * 1.5px stroke on mobile and 2px stroke on tablet/desktop.
 */
const HeroArrowUpRightIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="size-[24px] lg:size-[18px] xl:size-[24px] shrink-0 stroke-[1.5] md:stroke-[2] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
  >
    <path
      d="M6 18L18 6M18 6H10M18 6V14"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const HeroActionButtons: React.FC<HeroActionButtonsProps> = ({
  primaryCtaRef,
  primaryLabel = "Audit Your Website for Free",
  primaryHref = "/contact-us",
  secondaryLabel = "Book a Free Consultation",
  secondaryHref = "/contact-us",
}) => {
  const { openConsultationModal } = useConsultationModal();
  // Shared structural, typography, and responsive sizing tokens across both pill buttons
  const sharedPillClasses =
    "group inline-flex items-center justify-center whitespace-nowrap select-none rounded-full gap-[5px] font-dm-sans " +
    "w-full h-[48px] px-[24px] py-[12px] text-[14px] leading-[24px] font-medium " +
    "md:w-auto md:h-[60px] md:px-[27px] md:py-[18px] md:text-[16px] md:leading-[20px] md:font-semibold md:tracking-[-0.01em] " +
    "lg:px-[13px] lg:text-[13px] xl:px-[22px] xl:text-[15.5px] 2xl:px-[27px] 2xl:text-[16px] " +
    "transition-all duration-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#305CD8] focus-visible:ring-offset-2";

  return (
    <motion.div
      variants={fadeInUp}
      className="flex flex-col md:flex-row md:flex-nowrap items-stretch md:items-center justify-center md:justify-start gap-[12px] md:gap-[20px] lg:gap-[10px] xl:gap-[16px] 2xl:gap-[20px] w-full"
    >
      {/* Primary CTA Button: "Audit Your Website for Free" (Figma I65088:12724;65088:12168) */}
      <div ref={primaryCtaRef} className="w-full md:w-auto shrink-0">
        <Link
          href={primaryHref}
          className={`${sharedPillClasses} bg-[#305CD8] text-white border border-solid border-transparent md:shadow-[0_9px_45px_rgba(0,100,210,0.37)] hover:bg-[#903DD1] md:hover:shadow-[0_9px_45px_rgba(144,61,209,0.35)]`}
        >
          <span>{primaryLabel}</span>
          <HeroArrowUpRightIcon />
        </Link>
      </div>

      {/* Secondary Outline CTA Button: "Book a Free Consultation" (Figma I65088:12724;65088:12169) */}
      <div className="w-full md:w-auto shrink-0">
        {secondaryHref === "/contact-us" ? (
          <button
            type="button"
            onClick={openConsultationModal}
            className={`${sharedPillClasses} cursor-pointer bg-transparent text-[#092856] border border-solid border-[#092856] shadow-none hover:bg-[#903DD1] hover:border-[#903DD1] hover:text-white md:hover:shadow-[0_9px_45px_rgba(144,61,209,0.28)]`}
          >
            <span>{secondaryLabel}</span>
            <HeroArrowUpRightIcon />
          </button>
        ) : (
          <Link
            href={secondaryHref}
            className={`${sharedPillClasses} bg-transparent text-[#092856] border border-solid border-[#092856] shadow-none hover:bg-[#903DD1] hover:border-[#903DD1] hover:text-white md:hover:shadow-[0_9px_45px_rgba(144,61,209,0.28)]`}
          >
            <span>{secondaryLabel}</span>
            <HeroArrowUpRightIcon />
          </Link>
        )}
      </div>
    </motion.div>
  );
};

export default HeroActionButtons;
