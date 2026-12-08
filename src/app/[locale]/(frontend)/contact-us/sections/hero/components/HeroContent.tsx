/**
 * HeroContent Subcomponent
 *
 * Renders the Contact Us hero headline, supporting copy, and primary CTA button
 * linking to the Services directory.
 */

"use client";

import React from "react";
import { GoArrowUpRight } from "react-icons/go";
import { Button } from "@/app/[locale]/components/ui/button";
import { Link } from "@/lib/i18n/routing";

export interface HeroContentProps {
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  descRef?: React.RefObject<HTMLParagraphElement | null>;
  ctaRef: React.RefObject<HTMLDivElement | null>;
  badge?: string;
  title?: string;
  description?: string;
}

/**
 * Displays the hero heading, body copy, and Services CTA button.
 */
export const HeroContent: React.FC<HeroContentProps> = ({
  titleRef,
  descRef,
  ctaRef,
  badge,
  title = "Contact Us to Get Managed IT Services for Small Businesses",
  description = "We’re more than just an IT service provider, we’re your digital partner. To get managed IT services for your small business, fill out this form and schedule a meeting! From web development to digital marketing, small business owners trust us for affordable, white-label, and fully managed services. Drop us a message, and let’s make something amazing together!",
}) => {
  return (
    <div className="mx-auto max-w-[691px] space-y-[28px] text-center lg:mx-0 lg:space-y-[45px] lg:text-left">
      <div className="space-y-[8px] lg:space-y-[16px]">
        {badge && (
          <span className="inline-flex rounded-full bg-blue/10 px-[14px] py-[4px] font-dm-sans text-[13px] font-semibold uppercase tracking-wide text-blue">
            {badge}
          </span>
        )}
        <h1
          ref={titleRef}
          className="text-[48px] sm:text-[50px] lg:text-[72px] font-bold font-dm-sans leading-[54px] sm:leading-[1.18] tracking-[-0.01em] lg:tracking-[-0.03em] text-navy"
        >
          {title}
        </h1>
        <p
          ref={descRef}
          className="text-[16px] sm:text-[19px] lg:text-[24px] font-normal font-manrope leading-[27px] lg:leading-[1.5] text-secondary"
        >
          {description}
        </p>
      </div>

      {/* Magnetic CTA pill button */}
      <div ref={ctaRef} className="inline-block w-full sm:w-auto">
        <Button
          variant="default"
          size="lg"
          className="h-[48px] w-full sm:w-auto lg:h-[60px] gap-[5px] px-[24px] py-[12px] lg:px-[27px] rounded-full bg-blue hover:bg-blue/90 text-white font-dm-sans font-medium lg:font-semibold text-[14px] lg:text-[16px] leading-[24px] lg:leading-[20px] tracking-[-0.01em] lg:tracking-normal shadow-[0_9px_45px_rgba(0,100,210,0.37)] transition-colors"
          asChild
        >
          <Link href="/services">
            <span>See Our Services</span>
            <GoArrowUpRight className="!w-[20px] !h-[20px] lg:!w-[22px] lg:!h-[22px]" />
          </Link>
        </Button>
      </div>
    </div>
  );
};
