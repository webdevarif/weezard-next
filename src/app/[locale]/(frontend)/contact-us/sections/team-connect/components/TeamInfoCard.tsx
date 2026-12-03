/**
 * TeamInfoCard Subcomponent
 *
 * Left card of the Team Connect section matching Figma node 65068:12395.
 * Presents the team introduction headline and approachable communication copy.
 */

"use client";

import React from "react";

export interface TeamInfoCardProps {
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  descRef: React.RefObject<HTMLParagraphElement | null>;
  cardRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Displays the soft-gray card introducing who clients talk with at Weezard.
 */
export const TeamInfoCard: React.FC<TeamInfoCardProps> = ({
  titleRef,
  descRef,
  cardRef,
}) => {
  return (
    <div
      ref={cardRef}
      className="bg-[#F2F6F9] rounded-[16px] p-[24px] sm:p-[32px] lg:p-[40px] flex flex-col justify-center"
    >
      <div className="space-y-[16px]">
        <h2
          ref={titleRef}
          className="text-[28px] sm:text-[36px] lg:text-[45px] font-bold font-dm-sans leading-[1.2] tracking-[-0.02em] text-navy"
        >
          Who Will You Talk With to Get Managed IT Services for Your Small
          Business?
        </h2>
        <p
          ref={descRef}
          className="text-[16px] sm:text-[17px] lg:text-[18px] font-normal font-manrope leading-[1.5] text-secondary"
        >
          When you reach out to Weezard, you’re connecting with expert people
          who care about your business. Our team includes experts in design,
          development, digital strategy, and marketing. We speak your language,
          no tech jargon, just helpful advice to get things done right.
        </p>
      </div>
    </div>
  );
};
