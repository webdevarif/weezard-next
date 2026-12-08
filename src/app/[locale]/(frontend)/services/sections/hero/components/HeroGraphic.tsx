"use client";

/**
 * HeroGraphic Component for Service Page
 *
 * Modular Figma `68297:36891` recreation with:
 * - 4 concentric gradient orbit rings (`68297:36892..36895`) with subtle continuous rotation
 * - Cutout portrait (`68297:36896`) aligned flush to the bottom edge
 * - 4 floating 3D service icons (`68297:36897..36900`) with continuous staggered GSAP float & tilt
 */

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/animations/framer";
import { gsap } from "@/lib/animations/gsap";
import HeroManImg from "../assets/hero-man.webp";
import IconWebImg from "../assets/icon-web.webp";
import IconSeoImg from "../assets/icon-seo.webp";
import IconDesignImg from "../assets/icon-design.webp";
import IconDevImg from "../assets/icon-dev.webp";
import SafeMediaImage from "@/components/media/SafeMediaImage";

export interface ServicesHeroGraphicProps {
  heroImage?: { src: string; alt?: string };
  floatingIcons?: { src: string; alt?: string }[];
}

export const HeroGraphic: React.FC<ServicesHeroGraphicProps> = ({
  heroImage,
  floatingIcons,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const iconWebRef = useRef<HTMLDivElement>(null);
  const iconSeoRef = useRef<HTMLDivElement>(null);
  const iconDesignRef = useRef<HTMLDivElement>(null);
  const iconDevRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      // Continuous staggered floating + gentle tilt on the 4 3D icons (concentric rings stay static)
      const floatingIcons = [
        { el: iconWebRef.current, y: -12, x: 4, rot: -4, dur: 3.4, delay: 0 },
        { el: iconSeoRef.current, y: -14, x: -4, rot: 5, dur: 3.8, delay: 0.4 },
        { el: iconDesignRef.current, y: 10, x: 5, rot: -6, dur: 3.2, delay: 0.8 },
        { el: iconDevRef.current, y: -10, x: -5, rot: 4, dur: 4.0, delay: 1.2 },
      ];

      floatingIcons.forEach(({ el, y, x, rot, dur, delay }) => {
        if (!el) return;
        gsap.to(el, {
          y,
          x,
          rotation: rot,
          duration: dur,
          delay,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <motion.div
      ref={containerRef}
      variants={fadeInUp}
      className="relative flex justify-center items-end w-full max-w-[360px] xs:max-w-[400px] sm:max-w-[520px] lg:max-w-[649px] mx-auto lg:ml-auto lg:mr-0 select-none"
    >
      {/* Ambient background soft glow */}
      <div className="absolute inset-x-[10%] top-[12%] aspect-square rounded-full bg-[radial-gradient(circle,_rgba(199,176,254,0.35)_0%,_rgba(48,92,216,0.15)_50%,_transparent_70%)] blur-[35px] sm:blur-[50px] -z-[1] pointer-events-none" />

      {/* 649x721 Figma proportion box (79px..800px) */}
      <div className="relative w-full aspect-[649/721]">
        {/* Concentric Orbit Rings (68297:36892..36895) — static */}
        <svg
          viewBox="0 0 649 721"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
        >
          <defs>
            <linearGradient id="service_hero_ring_grad" x1="301.5" y1="25" x2="301.5" y2="720" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#666666" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="301.5" cy="372.5" r="347.5" stroke="url(#service_hero_ring_grad)" strokeWidth="1.5" />
          <circle cx="301.5" cy="372.5" r="323.5" stroke="url(#service_hero_ring_grad)" strokeWidth="1.5" />
          <circle cx="301.5" cy="372.5" r="298.5" stroke="url(#service_hero_ring_grad)" strokeWidth="1.5" />
          <circle cx="301.5" cy="372.5" r="275.5" stroke="url(#service_hero_ring_grad)" strokeWidth="1.5" />
        </svg>

        {/* Man Portrait (68297:36896) — flush to bottom with smooth transparent fade */}
        <div className="absolute -left-[3.39%] bottom-0 w-[98.61%] h-[84.74%] z-[1] pointer-events-none [mask-image:linear-gradient(to_bottom,black_68%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_68%,transparent_100%)]">
          {heroImage?.src ? (
            <SafeMediaImage
              asset={{
                secureUrl: heroImage.src,
                altText: heroImage.alt || "Designed to Grow Your Business",
              }}
              alt={heroImage.alt || "Designed to Grow Your Business"}
              fill
              priority
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 500px, 640px"
              className="object-contain object-bottom"
            />
          ) : (
            <Image
              src={HeroManImg}
              alt="Designed to Grow Your Business"
              fill
              priority
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 500px, 640px"
              className="object-contain object-bottom"
            />
          )}
        </div>

        {/* Floating 3D Icon 1: Web Design Window (68297:36897) */}
        <div
          ref={iconWebRef}
          className="absolute -left-[5.39%] top-[16.78%] w-[26.04%] aspect-square z-[2] pointer-events-none"
        >
          {floatingIcons?.[3]?.src ? (
            <SafeMediaImage
              asset={{ secureUrl: floatingIcons[3].src, altText: floatingIcons[3].alt || "" }}
              alt={floatingIcons[3].alt || ""}
              fill
              className="object-contain"
            />
          ) : (
            <Image src={IconWebImg} alt="" fill className="object-contain" />
          )}
        </div>

        {/* Floating 3D Icon 2: SEO Rocket (68297:36898) */}
        <div
          ref={iconSeoRef}
          className="absolute left-[49%] top-[1.94%] w-[16.5%] aspect-square z-[2] pointer-events-none"
        >
          {floatingIcons?.[2]?.src ? (
            <SafeMediaImage
              asset={{ secureUrl: floatingIcons[2].src, altText: floatingIcons[2].alt || "" }}
              alt={floatingIcons[2].alt || ""}
              fill
              className="object-contain"
            />
          ) : (
            <Image src={IconSeoImg} alt="" fill className="object-contain" />
          )}
        </div>

        {/* Floating 3D Icon 3: Pen Tool Nib (68297:36899) */}
        <div
          ref={iconDesignRef}
          className="absolute left-[77.04%] top-[17.48%] w-[16.64%] aspect-square z-[2] pointer-events-none"
        >
          {floatingIcons?.[0]?.src ? (
            <SafeMediaImage
              asset={{ secureUrl: floatingIcons[0].src, altText: floatingIcons[0].alt || "" }}
              alt={floatingIcons[0].alt || ""}
              fill
              className="object-contain"
            />
          ) : (
            <Image src={IconDesignImg} alt="" fill className="object-contain" />
          )}
        </div>

        {/* Floating 3D Icon 4: Code & Mobile Dev (68297:36900) */}
        <div
          ref={iconDevRef}
          className="absolute left-[80.89%] top-[36.06%] w-[24.96%] aspect-square z-[2] pointer-events-none"
        >
          {floatingIcons?.[1]?.src ? (
            <SafeMediaImage
              asset={{ secureUrl: floatingIcons[1].src, altText: floatingIcons[1].alt || "" }}
              alt={floatingIcons[1].alt || ""}
              fill
              className="object-contain"
            />
          ) : (
            <Image src={IconDevImg} alt="" fill className="object-contain" />
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default HeroGraphic;

