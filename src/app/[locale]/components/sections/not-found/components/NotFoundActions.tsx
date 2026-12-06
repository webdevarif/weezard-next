"use client";

/**
 * NotFoundActions Component
 *
 * Displays the 404 headline, helpful message, magnetic primary/outline CTAs,
 * and a 4-card quick navigation grid with tactile 3D tilt hover.
 */

import React, { useEffect, useRef } from "react";
import { GoArrowUpRight } from "react-icons/go";
import { Button } from "@/app/[locale]/components/ui/button";
import { Link } from "@/lib/i18n/routing";
import {
  gsap,
  animateCardTilt,
  animateMagnetic,
  animateTextReveal,
} from "@/lib/animations/gsap";

interface QuickRouteItem {
  label: string;
  description: string;
  href: string;
}

const QUICK_ROUTES: QuickRouteItem[] = [
  {
    label: "Services",
    description: "Web design, development & marketing",
    href: "/services",
  },
  {
    label: "Portfolio",
    description: "Explore our recent client work",
    href: "/portfolio",
  },
  {
    label: "Pricing",
    description: "Transparent packages from $99",
    href: "/pricing",
  },
  {
    label: "Blog",
    description: "Guides & growth insights",
    href: "/blog",
  },
];

export function NotFoundActions() {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const primaryBtnRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, { duration: 0.85, delay: 0.12, y: 28, blur: 8 });
      }
      if (descRef.current) {
        animateTextReveal(descRef.current, { duration: 0.85, delay: 0.22, y: 20, blur: 6 });
      }
      if (primaryBtnRef.current) {
        cleanups.push(animateMagnetic(primaryBtnRef.current, 0.22));
      }
      if (gridRef.current) {
        const cards = gridRef.current.querySelectorAll<HTMLElement>(".not-found-quick-card");
        gsap.from(cards, {
          opacity: 0,
          y: 24,
          duration: 0.7,
          stagger: 0.08,
          delay: 0.28,
          ease: "power3.out",
        });
        cards.forEach((card) => {
          cleanups.push(animateCardTilt(card, { maxTilt: 4, scale: 1.02 }));
        });
      }
    }, containerRef);

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  return (
    <div ref={containerRef} className="mt-[18px] w-full">
      <div className="mx-auto max-w-[640px] text-center">
        <h1
          ref={titleRef}
          className="font-dm-sans text-[30px] font-bold leading-[1.2] tracking-[-0.02em] text-navy sm:text-[40px] lg:text-title-2"
        >
          Oops! We couldn&apos;t find that page
        </h1>

        <p
          ref={descRef}
          className="mt-[14px] font-manrope text-[15px] font-normal leading-[1.6] text-secondary sm:text-[17px] lg:text-heading-2"
        >
          The page you&apos;re looking for may have been moved, renamed, or
          doesn&apos;t exist anymore. Let&apos;s get you back on track.
        </p>

        {/* Primary & Secondary Action Buttons */}
        <div className="mt-[28px] flex flex-col items-center justify-center gap-[14px] sm:flex-row sm:gap-[16px] lg:mt-[36px]">
          <div ref={primaryBtnRef} className="w-full sm:w-auto">
            <Button
              variant="default"
              size="lg"
              className="h-[50px] w-full rounded-full bg-blue px-[28px] font-dm-sans text-[15px] font-semibold text-white shadow-[0_9px_45px_rgba(0,100,210,0.35)] transition-colors hover:bg-blue/90 sm:h-[56px] sm:w-auto sm:text-[16px]"
              asChild
            >
              <Link href="/">
                <span>Back to Home</span>
                <GoArrowUpRight className="!h-[20px] !w-[20px]" />
              </Link>
            </Button>
          </div>

          <Button
            variant="outline"
            size="lg"
            className="h-[50px] w-full rounded-full border-navy/25 bg-white/80 px-[28px] font-dm-sans text-[15px] font-semibold text-navy transition-colors hover:border-blue hover:bg-blue/5 hover:text-blue sm:h-[56px] sm:w-auto sm:text-[16px]"
            asChild
          >
            <Link href="/contact-us">
              <span>Contact Us</span>
              <GoArrowUpRight className="!h-[20px] !w-[20px]" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div
        ref={gridRef}
        className="mx-auto mt-[44px] grid max-w-[1060px] grid-cols-1 gap-[16px] sm:grid-cols-2 lg:mt-[56px] lg:grid-cols-4 lg:gap-[20px]"
      >
        {QUICK_ROUTES.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="not-found-quick-card group flex flex-col justify-between rounded-[12px] border border-[#E0E6F6] bg-white p-[22px] text-left shadow-[0_10px_30px_rgba(37,75,148,0.05)] transition-colors duration-300 hover:border-blue hover:bg-blue hover:text-white hover:shadow-[0_18px_45px_rgba(48,92,216,0.22)]"
          >
            <div className="mb-[14px] flex items-center justify-between">
              <span className="font-dm-sans text-[18px] font-bold text-navy transition-colors duration-300 group-hover:text-white">
                {item.label}
              </span>
              <span className="flex h-[32px] w-[32px] items-center justify-center rounded-full bg-[#EEF2F9] text-blue transition-colors duration-300 group-hover:bg-white/20 group-hover:text-white">
                <GoArrowUpRight className="h-[18px] w-[18px]" />
              </span>
            </div>
            <p className="font-manrope text-[14px] leading-[1.5] text-secondary transition-colors duration-300 group-hover:text-white/90">
              {item.description}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
