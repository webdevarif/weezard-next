"use client";

/**
 * Why Choose Us Visual Collage Component
 *
 * Renders the layered two-photo collage with the tilted gradient card backdrop
 * and star-shaped decorative mask matching Figma node `64997:9368`, enhanced
 * with gentle GSAP scroll parallax.
 */

import React, { useEffect, useRef } from "react";
import SmallBusinessChooseUsBanner1 from "../../../assets/banner-1.jpg";
import SmallBusinessChooseUsBanner2 from "../../../assets/banner-2.jpg";
import { gsap, animateParallax } from "@/lib/animations/gsap";

export interface ChooseUsVisualProps {
  bannerImage?: { src: string; alt?: string };
}

export function ChooseUsVisual({ bannerImage }: ChooseUsVisualProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<SVGGElement>(null);
  const defaultBanner1Src =
    typeof SmallBusinessChooseUsBanner1 === "string"
      ? SmallBusinessChooseUsBanner1
      : SmallBusinessChooseUsBanner1.src;
  const defaultBanner2Src =
    typeof SmallBusinessChooseUsBanner2 === "string"
      ? SmallBusinessChooseUsBanner2
      : SmallBusinessChooseUsBanner2.src;

  useEffect(() => {
    if (!wrapperRef.current) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      animateParallax(wrapperRef.current!, {
        yPercent: -6,
        scrub: 1,
      });

      // Continuous 360° rotation on the decorative 8-pointed star (center 627, 92)
      if (!prefersReducedMotion && starRef.current) {
        gsap.to(starRef.current, {
          rotation: 360,
          svgOrigin: "627 92",
          duration: 20,
          repeat: -1,
          ease: "none",
        });
      }
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapperRef} className="relative flex justify-center lg:justify-end">
      <svg
        className="h-auto w-full max-w-[760px]"
        width="760"
        height="657"
        viewBox="0 0 760 657"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        xmlnsXlink="http://www.w3.org/1999/xlink"
        role="img"
        aria-label="Weezard team collaboration and workspace showcase"
      >
        <rect
          opacity="0.5"
          x="166.398"
          y="72.0391"
          width="490.673"
          height="486.087"
          rx="51"
          transform="rotate(6.95488 166.398 72.0391)"
          fill="url(#paint0_linear_why_choose_us)"
        />
        <g ref={starRef} opacity="0.5">
          <mask
            id="mask0_why_choose_us"
            style={{ maskType: "alpha" }}
            maskUnits="userSpaceOnUse"
            x="554"
            y="19"
            width="146"
            height="146"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M641.6 19L612.4 19V56.7525L585.705 30.0575L565.057 50.7049L591.753 77.4H554V106.6H591.752L565.057 133.295L585.705 153.943L612.4 127.247V165H641.6V127.247L668.295 153.943L688.943 133.295L662.247 106.6L700 106.6V77.4L662.247 77.4L688.943 50.7049L668.295 30.0574L641.6 56.7525V19Z"
              fill="white"
            />
          </mask>
          <g mask="url(#mask0_why_choose_us)">
            <g clipPath="url(#clip0_why_choose_us)">
              <path d="M700 19H554V165H700V19Z" fill="white" />
              <path
                d="M700 19H554V165H700V19Z"
                fill="url(#paint1_linear_why_choose_us)"
              />
              <g filter="url(#filter0_f_why_choose_us)">
                <path
                  d="M722.63 102.219L560.57 102.219V186.899H722.63V102.219Z"
                  fill="#8F5BFF"
                />
                <ellipse
                  cx="592.702"
                  cy="19.1604"
                  rx="81.7124"
                  ry="56.1158"
                  transform="rotate(-15 592.702 19.1604)"
                  fill="#00F0FF"
                />
              </g>
            </g>
          </g>
        </g>
        <path
          d="M0 16C0 7.16345 7.16344 0 16 0H473C481.837 0 489 7.16344 489 16V507C489 515.837 481.837 523 473 523H16C7.16345 523 0 515.837 0 507V16Z"
          fill="url(#pattern0_why_choose_us)"
        />
        <path
          d="M420 203C420 194.163 427.163 187 436 187H744C752.837 187 760 194.163 760 203V641C760 649.837 752.837 657 744 657H436C427.163 657 420 649.837 420 641V203Z"
          fill="url(#pattern1_why_choose_us)"
        />
        <defs>
          <filter
            id="filter0_f_why_choose_us"
            x="452.434"
            y="-99.0391"
            width="330.197"
            height="345.938"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feBlend
              mode="normal"
              in="SourceGraphic"
              in2="BackgroundImageFix"
              result="shape"
            />
            <feGaussianBlur
              stdDeviation="30"
              result="effect1_foregroundBlur_why_choose_us"
            />
          </filter>
          <pattern
            id="pattern0_why_choose_us"
            patternContentUnits="objectBoundingBox"
            width="1"
            height="1"
          >
            <use
              xlinkHref="#image0_why_choose_us"
              transform="matrix(0.00106953 0 0 0.001 -0.302147 0)"
            />
          </pattern>
          <pattern
            id="pattern1_why_choose_us"
            patternContentUnits="objectBoundingBox"
            width="1"
            height="1"
          >
            <use
              xlinkHref="#image1_why_choose_us"
              transform="matrix(0.000506171 0 0 0.000366166 -1.07286 0)"
            />
          </pattern>
          <linearGradient
            id="paint0_linear_why_choose_us"
            x1="657.072"
            y1="72.0391"
            x2="258.431"
            y2="620.292"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#C7B0FE" stopOpacity="0.2" />
            <stop offset="1" stopColor="#305CD8" />
          </linearGradient>
          <linearGradient
            id="paint1_linear_why_choose_us"
            x1="829.367"
            y1="150.677"
            x2="551.424"
            y2="135.927"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#C7B0FE" />
            <stop offset="1" stopColor="#305CD8" />
          </linearGradient>
          <clipPath id="clip0_why_choose_us">
            <rect
              width="146"
              height="146"
              fill="white"
              transform="translate(554 19)"
            />
          </clipPath>
          <image
            id="image0_why_choose_us"
            width="1500"
            height="1000"
            preserveAspectRatio="xMidYMid slice"
            xlinkHref={bannerImage?.src || defaultBanner1Src}
          />
          <image
            id="image1_why_choose_us"
            width="4096"
            height="2731"
            preserveAspectRatio="xMaxYMid meet"
            xlinkHref={defaultBanner2Src}
          />
        </defs>
      </svg>
    </div>
  );
}
