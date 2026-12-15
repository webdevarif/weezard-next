/**
 * TeamInfoCard Subcomponent
 *
 * Left card of the Team Connect section matching Figma node 65068:12395.
 * Presents the team introduction headline and approachable communication copy.
 */

"use client";

import React from "react";
import { GoArrowUpRight } from "react-icons/go";
import { Link } from "@/lib/i18n/routing";
import { Button } from "@/app/[locale]/components/ui/button";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";

export interface TeamInfoCardProps {
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  descRef: React.RefObject<HTMLParagraphElement | null>;
  cardRef: React.RefObject<HTMLDivElement | null>;
  title?: string;
  description?: string;
  cta?: { label: string; href: string };
}

/**
 * Displays the soft-gray card introducing who clients talk with at Weezard.
 */
export const TeamInfoCard: React.FC<TeamInfoCardProps> = ({
  titleRef,
  descRef,
  cardRef,
  title = "Who Will You Talk With to Get Managed IT Services for Your Small Business?",
  description = "When you reach out to Weezard, you’re connecting with expert people who care about your business. Our team includes experts in design, development, digital strategy, and marketing. We speak your language, no tech jargon, just helpful advice to get things done right.",
  cta,
}) => {
  return (
    <div
      ref={cardRef}
      className="w-full bg-[#F2F6F9] rounded-[16px] p-[16px] sm:p-[32px] lg:p-[40px] flex flex-col justify-center"
    >
      <div className="space-y-[10px] lg:space-y-[16px]">
        <h2
          ref={titleRef}
          className="text-[32px] sm:text-[36px] lg:text-[45px] font-bold font-dm-sans leading-[45px] lg:leading-[1.2] tracking-[-0.01em] lg:tracking-[-0.02em] text-navy"
        >
          {title}
        </h2>
        {/* Mobile 3-line expandable copy matching Figma 65070:4599 */}
        <div className="lg:hidden">
          <ExpandableParagraph
            text={description}
            lines={3}
            variant="blue"
            align="left"
            className="text-[14px] font-normal font-manrope leading-[22px] text-secondary"
            buttonClassName="text-[14px] font-medium leading-[20px] mt-[6px]"
          />
        </div>
        {/* Desktop full paragraph */}
        <p
          ref={descRef}
          className="hidden lg:block text-[18px] font-normal font-manrope leading-[1.5] text-secondary"
        >
          {description}
        </p>
        {cta && (
          <div className="pt-[8px]">
            <Button
              variant="default"
              className="h-[48px] rounded-full bg-blue px-[24px] font-dm-sans text-[15px] font-semibold text-white hover:bg-blue/90"
              asChild
            >
              <Link href={cta.href} className="inline-flex items-center gap-[6px]">
                <span>{cta.label}</span>
                <GoArrowUpRight className="!w-[18px] !h-[18px]" />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
