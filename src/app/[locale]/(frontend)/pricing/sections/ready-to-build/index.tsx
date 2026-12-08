"use client";

/**
 * Ready to Build Section ("Ready to Build the Website Your Business Deserves?")
 *
 * Implements Figma node `65385:7178` (Desktop) & `65229:8772` (Mobile):
 * - Split surface: #EEF2F9 top backdrop transitioning to #FFFFFF behind the
 *   bottom half of the showcase banner image
 * - Desktop: Left-aligned heading + description, right-aligned "Pick Your Package" CTA
 * - Mobile: Centered heading, ExpandableParagraph, full-width 48px CTA
 * - Layer 2 GSAP `animateTextReveal`, Layer 3 `animateParallax`, Layer 4 `animateMagnetic`
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { GoArrowUpRight } from "react-icons/go";
import { Button } from "@/app/[locale]/components/ui/button";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";
import {
  gsap,
  animateTextReveal,
  animateParallax,
  animateMagnetic,
} from "@/lib/animations/gsap";
import ReadyToBuildBanner from "./assets/ready-to-build-banner.png";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { Link } from "@/lib/i18n/routing";

const DESCRIPTION_TEXT =
  "Join the growing list of smart small businesses choosing Weezard to handle their web presence with care and confidence. Let’s turn your ideas into a fully working website that works hard for your goals.";

export interface ReadyToBuildSectionProps {
  title?: string;
  description?: string;
  cta?: { label: string; href: string };
  bannerImage?: { src: string; alt?: string };
}

export function ReadyToBuildSection({
  title = "Ready to Build the Website Your Business Deserves?",
  description = DESCRIPTION_TEXT,
  cta,
  bannerImage,
}: ReadyToBuildSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descDesktopRef = useRef<HTMLParagraphElement>(null);
  const descMobileRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, {
          scrollTrigger: true,
          y: 26,
          blur: 6,
        });
      }
      if (descDesktopRef.current) {
        animateTextReveal(descDesktopRef.current, {
          scrollTrigger: true,
          delay: 0.12,
          y: 20,
          blur: 5,
        });
      }
      if (descMobileRef.current) {
        animateTextReveal(descMobileRef.current, {
          scrollTrigger: true,
          delay: 0.12,
          y: 20,
          blur: 5,
        });
      }
      if (imageWrapRef.current && sectionRef.current) {
        animateParallax(imageWrapRef.current, {
          yPercent: -4,
          trigger: sectionRef.current,
          scrub: 1,
        });
      }
      if (ctaRef.current) {
        cleanups.push(animateMagnetic(ctaRef.current, 0.22));
      }
    }, sectionRef);

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  const handleScrollToPlans = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("pricing-plans");
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden pt-[60px] pb-[40px] sm:pt-[90px] sm:pb-[60px] lg:pt-[120px] lg:pb-[70px] bg-transparent"
    >
      {/* Top #EEF2F9 Split Backdrop matching Figma Rectangle 9071 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[540px] sm:h-[600px] lg:h-[688px] bg-[#EEF2F9]"
      />

      <div className="container relative z-10">
        {/* Top Header Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-[20px] md:gap-[40px] mb-[32px] lg:mb-[50px]">
          <div className="max-w-[680px] text-center md:text-left mx-auto md:mx-0">
            <h2
              ref={titleRef}
              className="font-dm-sans font-bold text-[32px] sm:text-[38px] lg:text-[45px] leading-[1.2] tracking-[-0.02em] text-navy"
            >
              {title}
            </h2>

            {/* Desktop Subtitle */}
            <p
              ref={descDesktopRef}
              className="hidden md:block mt-[14px] font-manrope font-normal text-[17px] lg:text-[18px] leading-[1.55] text-secondary max-w-[640px]"
            >
              {description}
            </p>

            {/* Mobile Expandable Subtitle */}
            <div ref={descMobileRef} className="block md:hidden mt-[10px]">
              <ExpandableParagraph
                text={description}
                lines={3}
                variant="blue"
                align="center"
                className="font-manrope text-[15px] leading-[1.55] text-secondary"
              />
            </div>
          </div>

          <div className="shrink-0 w-full md:w-auto">
            <Button
              asChild
              variant="default"
              className="w-full md:w-auto h-[48px] sm:h-[56px] rounded-full bg-blue hover:bg-blue/90 text-white px-[28px] font-dm-sans font-semibold text-[15px] sm:text-[16px] shadow-[0_9px_35px_rgba(48,92,216,0.28)] transition-colors"
            >
              {!cta?.href || cta.href.startsWith("#") ? (
                <a
                  ref={ctaRef}
                  href={cta?.href || "#pricing-plans"}
                  onClick={handleScrollToPlans}
                  className="inline-flex items-center justify-center gap-[8px]"
                >
                  <span>{cta?.label || "Pick Your Package"}</span>
                  <GoArrowUpRight className="!w-[18px] !h-[18px]" />
                </a>
              ) : (
                <Link
                  ref={ctaRef}
                  href={cta.href}
                  className="inline-flex items-center justify-center gap-[8px]"
                >
                  <span>{cta.label}</span>
                  <GoArrowUpRight className="!w-[18px] !h-[18px]" />
                </Link>
              )}
            </Button>
          </div>
        </div>

        {/* Wide Showcase Image Card */}
        <div
          ref={imageWrapRef}
          className="relative w-full aspect-[390/320] sm:aspect-[16/9] lg:aspect-[1320/629] rounded-[16px] overflow-hidden shadow-[0_16px_50px_rgba(9,40,86,0.08)]"
        >
          {bannerImage?.src ? (
            <SafeMediaImage
              asset={{
                secureUrl: bannerImage.src,
                altText:
                  bannerImage.alt ||
                  "Small business owner reviewing website strategy with Weezard",
              }}
              alt={
                bannerImage.alt ||
                "Small business owner reviewing website strategy with Weezard"
              }
              fill
              sizes="(max-width: 768px) 100vw, 1320px"
              className="object-cover object-center"
            />
          ) : (
            <Image
              src={ReadyToBuildBanner}
              alt="Small business owner reviewing website strategy with Weezard"
              fill
              sizes="(max-width: 768px) 100vw, 1320px"
              className="object-cover object-center"
            />
          )}
          {/* Subtle bottom royal-blue atmospheric tint matching Figma */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(48,92,216,0)_42%,rgba(48,92,216,0.45)_100%)]"
          />
        </div>
      </div>
    </section>
  );
}
