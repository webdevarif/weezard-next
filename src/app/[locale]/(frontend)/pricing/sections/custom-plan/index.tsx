"use client";

/**
 * Custom Plan Banner Section
 *
 * Implements Figma node `65164:6870` ("Custom Plan") with the signature
 * purple-to-blue gradient banner, decorative rounded-square outlines,
 * and magnetic yellow "Request a Custom Quote" CTA.
 */

import React, { useEffect, useRef } from "react";
import { GoArrowUpRight } from "react-icons/go";
import { Link } from "@/lib/i18n/routing";
import { Button } from "@/app/[locale]/components/ui/button";
import {
  gsap,
  animateTextReveal,
  animateMagnetic,
} from "@/lib/animations/gsap";
import { CUSTOM_PLAN_DATA } from "../../data/pricingData";

export interface CustomPlanSectionProps {
  title?: string;
  description?: string;
  cta?: { label: string; href: string };
}

export function CustomPlanSection({
  title = CUSTOM_PLAN_DATA.title,
  description = CUSTOM_PLAN_DATA.description,
  cta,
}: CustomPlanSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const btnRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, {
          scrollTrigger: true,
          y: 22,
          blur: 6,
        });
      }
      if (descRef.current) {
        animateTextReveal(descRef.current, {
          scrollTrigger: true,
          delay: 0.12,
          y: 18,
          blur: 5,
        });
      }
    }, section);

    const cleanupMagnetic = btnRef.current
      ? animateMagnetic(btnRef.current, 0.22)
      : undefined;

    return () => {
      ctx.revert();
      cleanupMagnetic?.();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative pt-[60px] sm:pt-[80px] lg:pt-[120px] pb-[20px] bg-white"
    >
      <div className="container">
        <div className="relative overflow-hidden rounded-[16px] bg-[linear-gradient(273.04deg,_#C7B0FE_-83.65%,_#305CD8_97.64%)] px-[24px] py-[40px] sm:px-[45px] sm:py-[52px] lg:px-[95px] lg:py-[60px]">
          {/* Decorative Geometric Rounded Squares matching Figma 65164:6851 */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 opacity-20"
          >
            <span className="absolute -left-[21px] bottom-[-13px] w-[111px] h-[125px] rounded-[18px] border-[5px] border-solid border-white/70" />
            <span className="hidden sm:block absolute left-[42px] -top-[67px] w-[111px] h-[125px] rounded-[18px] border-[5px] border-solid border-white/70" />
            <span className="hidden md:block absolute left-[55%] -bottom-[21px] w-[111px] h-[125px] rounded-[18px] border-[5px] border-solid border-white/70" />
            <span className="hidden sm:block absolute right-[120px] -top-[69px] w-[111px] h-[125px] rounded-[18px] border-[5px] border-solid border-white/55" />
            <span className="absolute -right-[46px] -bottom-[34px] w-[111px] h-[125px] rounded-[18px] border-[5px] border-solid border-white/55" />
          </div>

          {/* Content & CTA */}
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-[28px] lg:gap-[48px]">
            <div className="max-w-[536px]">
              <h2
                ref={titleRef}
                className="font-dm-sans font-bold text-[28px] sm:text-[36px] lg:text-title-2 leading-[1.2] tracking-[-0.02em] text-white"
              >
                {title}
              </h2>
              <p
                ref={descRef}
                className="font-manrope font-normal text-[16px] sm:text-[17px] lg:text-heading-2 leading-[1.5] text-white/95 mt-[16px]"
              >
                {description}
              </p>
            </div>

            <div className="shrink-0 w-full sm:w-auto">
              <Button
                asChild
                variant="yellow"
                className="w-full sm:w-auto h-[54px] lg:h-[60px] rounded-full px-[27px] py-[18px] font-dm-sans font-semibold text-[16px] leading-[20px] text-navy shadow-md"
              >
                <Link
                  ref={btnRef}
                  href={cta?.href || CUSTOM_PLAN_DATA.buttonHref}
                  className="inline-flex items-center justify-center gap-[6px]"
                >
                  <span>{cta?.label || CUSTOM_PLAN_DATA.buttonLabel}</span>
                  <GoArrowUpRight className="!w-[20px] !h-[20px]" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
