/**
 * CtaContent Component for Services / Web Design Page
 * Renders the headline, description, and high-fidelity collaboration mockup
 * with a floating royal blue "Book Your Free Consultation ↗" pill CTA button.
 */

"use client";

import React, { useEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import { Link } from "@/lib/i18n/routing";
import { ArrowUpRight } from "lucide-react";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { gsap, animateTextReveal, animateMagnetic } from "@/lib/animations/gsap";
import { ExpandableParagraph } from "@/app/[locale]/components/ui/expandable-paragraph";
import ctaConsultationImg from "../assets/cta_consultation.webp";

export interface CtaContentProps {
  title?: string;
  subtitle?: string;
  cta?: { label: string; href: string };
  image?: StaticImageData | string;
  imageAlt?: string;
}

export const CtaContent: React.FC<CtaContentProps> = ({
  title = "Ready to Build a Website That Performs?",
  subtitle = "Let’s create something that not only looks great but drives real business results. Whether you’re just starting out or looking to improve your current website, we’re here to help.",
  cta = { label: "Book Your Free Consultation", href: "/contact-us" },
  image = ctaConsultationImg,
  imageAlt = "Weezard Web Design and Strategy Team collaborating on digital products",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const ctaBtnRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const cleanups: Array<() => void> = [];
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        animateTextReveal(titleRef.current, {
          duration: 0.85,
          y: 28,
          blur: 6,
          scrollTrigger: true,
        });
      }
      if (descRef.current) {
        animateTextReveal(descRef.current, {
          duration: 0.8,
          delay: 0.12,
          y: 20,
          blur: 5,
          scrollTrigger: true,
        });
      }
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, y: 28, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.75,
            delay: 0.18,
            ease: "power3.out",
            scrollTrigger: {
              trigger: cardRef.current,
              start: "top 90%",
              once: true,
            },
          }
        );
      }
      if (ctaBtnRef.current) {
        cleanups.push(animateMagnetic(ctaBtnRef.current, 0.22));
      }
    }, containerRef);

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full lg:max-w-[630px] flex flex-col gap-[30px] lg:gap-10 text-white">
      {/* Header text container (+ mobile CTA button) */}
      <div className="space-y-[24px] lg:space-y-5">
        <div className="space-y-[10px] sm:space-y-5">
          <h2
            ref={titleRef}
            className="text-[32px] leading-[45px] sm:text-[40px] lg:text-[44px] font-bold font-dm-sans lg:leading-[1.18] -tracking-[0.02em] text-white"
          >
            {title}
          </h2>
          <div ref={descRef}>
            <ExpandableParagraph
              text={subtitle}
              lines={3}
              variant="yellow"
              align="left"
              className="text-[#CBD5E1] text-[14px] leading-[21px] sm:text-[16px] font-manrope lg:font-dm-sans sm:leading-[1.65] max-w-[540px]"
            />
          </div>
        </div>

        {/* Mobile full-width CTA button placed below description (Figma 64749:2650) */}
        <div className="block lg:hidden">
          <Link
            href={cta.href}
            className="w-full h-[48px] px-[24px] rounded-full bg-[#305CD8] hover:bg-[#254cb8] text-white font-dm-sans font-semibold text-[16px] leading-[20px] inline-flex items-center justify-center gap-[5px] transition-colors duration-300"
          >
            <span>{cta.label}</span>
            <ArrowUpRight className="w-[18px] h-[18px] stroke-[2]" />
          </Link>
        </div>
      </div>

      {/* Collaboration showcase image card with desktop floating CTA pill */}
      <div
        ref={cardRef}
        className="relative w-full h-[300px] lg:h-auto lg:aspect-[630/337] rounded-[8px] lg:rounded-[16px] overflow-hidden border border-white/10 group"
      >
        {typeof image === "string" ? (
          <SafeMediaImage
            asset={{ secureUrl: image, altText: imageAlt }}
            alt={imageAlt}
            fill
            priority={false}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 630px"
          />
        ) : (
          <Image
            src={image}
            alt={imageAlt}
            fill
            priority={false}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 630px"
          />
        )}

        {/* Desktop floating pill CTA button placed inside image */}
        <div className="hidden lg:block absolute top-6 left-6 z-10">
          <Link
            ref={ctaBtnRef}
            href={cta.href}
            className="inline-flex items-center gap-2.5 px-6 py-3 sm:px-7 sm:py-3.5 rounded-full bg-[#305CD8] hover:bg-[#254cb8] text-white font-dm-sans font-semibold text-[14px] sm:text-[15px] shadow-[0_9px_45px_rgba(0,100,210,0.37)] transition-all duration-300 hover:shadow-[0_12px_50px_rgba(0,100,210,0.55)] active:scale-95"
          >
            <span>{cta.label}</span>
            <ArrowUpRight className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.2]" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CtaContent;
