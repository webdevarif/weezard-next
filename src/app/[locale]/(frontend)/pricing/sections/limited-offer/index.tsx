"use client";

/**
 * Limited Time Offer Section ("50% Off Our Growth Plan – Limited Time Only!")
 *
 * Implements Figma node `65172:7483` (Desktop) & `65229:8773` (Mobile):
 * - Left column: Offer headline, bold-highlighted copy (ExpandableParagraph on mobile),
 *   and "Claim This Offer Now" magnetic CTA pill button
 * - Right column: "Offer Details (visually separated)" gradient card with 6 arrow-list items
 *   and decorative bottom-right 3D price-tag graphic
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { GoArrowDownRight, GoArrowUpRight } from "react-icons/go";
import { Link } from "@/lib/i18n/routing";
import { Button } from "@/app/[locale]/components/ui/button";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";
import {
  gsap,
  animateTextReveal,
  animateStagger,
  animateParallax,
  animateMagnetic,
} from "@/lib/animations/gsap";
import OfferPriceTag from "./assets/offer-price-tag.png";
import SafeMediaImage from "@/components/media/SafeMediaImage";

const OFFER_ITEMS = [
  "Full Custom Website (up to 5 pages)",
  "eCommerce Setup",
  "Advanced SEO",
  "Blog & Social Media Integration",
  "Priority Support for 1 Month",
  "3 Revision Rounds",
];

const MOBILE_DESCRIPTION =
  "Your dream website is just one click away. Now, it costs half as much. For a limited time only, get our best-selling Growth Package at 50% off. That’s everything from custom design to eCommerce setup, SEO, and social media integration. Only for half the price.";

export interface LimitedOfferSectionProps {
  badge?: string;
  title?: string;
  description?: string;
  cta?: { label: string; href: string };
  priceTagImage?: { src: string; alt?: string };
}

export function LimitedOfferSection({
  badge,
  title = "50% Off Our Growth Plan – Limited Time Only!",
  description,
  cta,
  priceTagImage,
}: LimitedOfferSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descDesktopRef = useRef<HTMLParagraphElement>(null);
  const descMobileRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);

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
      if (listRef.current) {
        const tween = animateStagger(listRef.current, "[data-stagger-item]", {
          stagger: 0.08,
          duration: 0.6,
        });
        tween.pause();
        gsap.to(tween, {
          progress: 1,
          duration: tween.totalDuration(),
          ease: "none",
          scrollTrigger: {
            trigger: listRef.current,
            start: "top 85%",
            once: true,
          },
        });
      }
      if (tagRef.current && sectionRef.current) {
        animateParallax(tagRef.current, {
          yPercent: -10,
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

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-[50px] sm:py-[70px] lg:py-[100px] bg-transparent"
    >
      <div className="container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[538fr_667fr] gap-[30px] lg:gap-[80px] xl:gap-[115px] items-center">
          {/* Left Copy & CTA */}
          <div className="text-center lg:text-left">
            {badge && (
              <span className="mb-[12px] inline-flex rounded-full bg-blue/10 px-[14px] py-[4px] font-dm-sans text-[13px] font-semibold uppercase tracking-wide text-blue">
                {badge}
              </span>
            )}
            <h2
              ref={titleRef}
              className="font-dm-sans font-bold text-[32px] sm:text-[38px] lg:text-[45px] leading-[1.2] tracking-[-0.02em] text-navy"
            >
              {title}
            </h2>

            {/* Desktop Paragraph with bold emphasis */}
            <p
              ref={descDesktopRef}
              className="hidden md:block mt-[16px] font-manrope font-normal text-[17px] lg:text-[18px] leading-[1.55] text-secondary"
            >
              {description ? (
                description
              ) : (
                <>
                  Your dream website is just one click away. Now, it costs half
                  as much. For a{" "}
                  <strong className="font-semibold text-navy">
                    limited time only
                  </strong>
                  , get our best-selling{" "}
                  <strong className="font-semibold text-navy">
                    Growth Package at 50% off.
                  </strong>{" "}
                  That’s everything from custom design to eCommerce setup, SEO,
                  and social media integration. Only for half the price.
                </>
              )}
            </p>

            {/* Mobile Expandable Paragraph */}
            <div ref={descMobileRef} className="block md:hidden mt-[12px]">
              <ExpandableParagraph
                text={description || MOBILE_DESCRIPTION}
                lines={3}
                variant="blue"
                align="center"
                className="font-manrope text-[15px] leading-[1.55] text-secondary"
              />
            </div>

            <div className="mt-[28px] lg:mt-[36px] w-full lg:w-auto">
              <Button
                asChild
                variant="default"
                className="w-full sm:w-auto h-[48px] sm:h-[56px] rounded-full bg-blue hover:bg-blue/90 text-white px-[28px] font-dm-sans font-semibold text-[15px] sm:text-[16px] shadow-[0_9px_35px_rgba(48,92,216,0.28)] transition-colors"
              >
                <Link
                  ref={ctaRef}
                  href={cta?.href || "/contact-us"}
                  className="inline-flex items-center justify-center gap-[8px]"
                >
                  <span>{cta?.label || "Claim This Offer Now"}</span>
                  <GoArrowUpRight className="!w-[18px] !h-[18px]" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Right Offer Details Card */}
          <div className="relative overflow-hidden rounded-[16px] bg-[linear-gradient(135deg,_rgba(48,92,216,0.12)_0%,_rgba(238,242,249,0.7)_45%,_#F7F9FC_100%)] border border-[#E5ECF6] p-[24px] sm:p-[36px] lg:py-[50px] lg:px-[40px]">
            <h3 className="relative z-10 font-dm-sans font-bold text-[24px] sm:text-[28px] lg:text-[32px] leading-[1.25] tracking-[-0.02em] text-navy mb-[20px] sm:mb-[24px]">
              Offer Details
            </h3>

            <ul ref={listRef} className="relative z-10 flex flex-col gap-[14px] sm:gap-[16px]">
              {OFFER_ITEMS.map((item) => (
                <li
                  key={item}
                  data-stagger-item
                  className="flex items-center gap-[10px] sm:gap-[12px] font-manrope font-medium text-[16px] sm:text-[18px] leading-[1.45] text-navy"
                >
                  <GoArrowDownRight
                    aria-hidden="true"
                    className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px] text-blue shrink-0"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Decorative 3D Price Tag Graphic */}
            <div
              ref={tagRef}
              aria-hidden="true"
              className="pointer-events-none select-none absolute -bottom-[28px] -right-[24px] sm:-bottom-[36px] sm:-right-[28px] w-[190px] sm:w-[250px] lg:w-[300px]"
            >
              {priceTagImage?.src ? (
                <SafeMediaImage
                  asset={{
                    secureUrl: priceTagImage.src,
                    altText: priceTagImage.alt || "",
                  }}
                  alt={priceTagImage.alt || ""}
                  width={300}
                  height={300}
                  className="w-full h-auto object-contain"
                />
              ) : (
                <Image
                  src={OfferPriceTag}
                  alt=""
                  className="w-full h-auto object-contain"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
