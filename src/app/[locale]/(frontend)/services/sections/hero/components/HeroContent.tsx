/**
 * HeroContent Component for Service Page
 * 
 * Renders the primary title, subtitle, and call-to-action button
 * on the Service page hero section matching Figma design specifications:
 * - Title: "Designed to Grow Your Business"
 * - Subtitle: "From Branding design to full-stack development, we provide end-to-end digital solutions."
 * - CTA Button: "View Our Packages ↗" linking smoothly to #pricing.
 */

"use client";

import React from "react";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/animations/framer";
import { Button } from "@/app/[locale]/components/ui/button";
import { Link } from "@/lib/i18n/routing";
import { GoArrowUpRight } from "react-icons/go";

export interface ServicesHeroContentProps {
  badge?: string;
  title?: string;
  subtitle?: string;
}

export const HeroContent: React.FC<ServicesHeroContentProps> = ({
  badge,
  title,
  subtitle = "From Branding design to full-stack development, we provide end-to-end digital solutions.",
}) => {
  return (
    <div className="text-left w-full max-w-[650px] mx-0">
      {badge && (
        <motion.div variants={fadeInUp} className="mb-[12px]">
          <span className="inline-flex rounded-full bg-blue/10 px-[14px] py-[4px] font-dm-sans text-[13px] font-semibold uppercase tracking-wide text-blue">
            {badge}
          </span>
        </motion.div>
      )}
      {/* Primary Hero Heading (Mobile: 40px/46px for clean 2-line wrap; sm: 48px/54px; Desktop 68297:36888: 72/700/85) */}
      <motion.h1
        variants={fadeInUp}
        className="text-[48px] leading-[54px] tracking-[-0.01em] lg:tracking-normal lg:text-[62px] min-[1220px]:text-[72px] lg:leading-[1.18] min-[1220px]:leading-[85px] mb-[8px] sm:mb-[16px] text-[#092856] font-bold font-dm-sans text-left"
      >
        {title ? (
          title
        ) : (
          <>
            Designed to Grow <br className="hidden sm:inline" />
            Your Business
          </>
        )}
      </motion.h1>

      {/* Subtitle / Descriptive Copy (Mobile 68297:37092: Manrope 16/400/27; Desktop 68297:36889: 24/400/36) */}
      <motion.p
        variants={fadeInUp}
        className="font-manrope text-[16px] leading-[27px] sm:text-[18px] lg:text-[21px] min-[1220px]:text-[24px] font-normal text-[#495162] mb-[28px] sm:mb-[36px] lg:mb-[45px] max-w-full lg:max-w-[600px] lg:leading-[32px] min-[1220px]:leading-[36px] text-left"
      >
        {subtitle}
      </motion.p>

      {/* Call To Action Button: View Our Packages (Mobile 68297:37094: 48px, DM Sans 14/500/24; Desktop 68297:36890: 60px) */}
      <motion.div
        variants={fadeInUp}
        className="w-full sm:w-auto flex justify-start items-center"
      >
        <Button
          variant="default"
          size="lg"
          className="w-full sm:w-auto bg-[#305CD8] hover:bg-[#305CD8]/90 text-white rounded-full h-[48px] sm:h-[54px] lg:h-[60px] px-[24px] sm:px-[27px] font-dm-sans lg:font-manrope font-medium lg:font-semibold text-[14px] leading-[24px] sm:text-[16px] shadow-[0_9px_45px_rgba(0,100,210,0.37)] transition-all duration-200"
          asChild
        >
          <Link href="#pricing" className="flex items-center justify-center w-full gap-[5px]">
            <span>View Our Packages</span>
            <GoArrowUpRight className="!h-[20px] !w-[20px]" />
          </Link>
        </Button>
      </motion.div>
    </div>
  );
};

export default HeroContent;

