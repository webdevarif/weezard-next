"use client";

/**
 * HeroFloatingAssets Component
 *
 * Renders the 6 floating 3D illustrations and vector target graphic around
 * the Pricing Hero section with scroll-linked GSAP parallax depth.
 */

import React from "react";
import Image from "next/image";
import FloatTopLeft from "../assets/hero-float-top-left.png";
import FloatLeftMid from "../assets/hero-float-left-mid.png";
import FloatBottomLeft from "../assets/hero-float-bottom-left.png";
import FloatTopRight from "../assets/hero-float-top-right.png";
import HeroTarget from "../assets/hero-target.svg";
import FloatBottomRight from "../assets/hero-float-bottom-right.png";
import MobileHeroBg from "../assets/mobile-hero-bg.svg";
import SafeMediaImage from "@/components/media/SafeMediaImage";

export interface HeroFloatingAssetsProps {
  floatingImages?: { src: string; alt?: string }[];
}

export function HeroFloatingAssets({ floatingImages }: HeroFloatingAssetsProps) {
  const topLeft = floatingImages?.[0]?.src;
  const topRight = floatingImages?.[1]?.src;
  const bottomLeft = floatingImages?.[2]?.src;
  const bottomRight = floatingImages?.[3]?.src;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
    >
      {/* Top-Left 3D Floating Element */}
      <div
        data-parallax-y="-16"
        className="hidden md:block absolute top-[48px] lg:top-[62px] left-[4%] lg:left-[12%] xl:left-[17%] w-[88px] lg:w-[124px] xl:w-[140px] opacity-90"
      >
        {topLeft ? (
          <SafeMediaImage
            asset={{ secureUrl: topLeft, altText: floatingImages?.[0]?.alt || "" }}
            alt={floatingImages?.[0]?.alt || ""}
            width={140}
            height={140}
            className="w-full h-auto drop-shadow-md"
            priority
          />
        ) : (
          <Image
            src={FloatTopLeft}
            alt=""
            className="w-full h-auto drop-shadow-md"
            priority
          />
        )}
      </div>

      {/* Mid-Left Tilted 3D Floating Element */}
      <div
        data-parallax-y="18"
        className="hidden md:block absolute top-[40%] left-[2%] lg:left-[8%] xl:left-[13%] w-[92px] lg:w-[126px] xl:w-[142px] -rotate-[15deg] opacity-95"
      >
        <Image
          src={FloatLeftMid}
          alt=""
          className="w-full h-auto drop-shadow-md"
        />
      </div>

      {/* Bottom-Left 3D Floating Element */}
      <div
        data-parallax-y="-12"
        className="hidden md:block absolute bottom-[40px] lg:bottom-[72px] left-[4%] lg:left-[6%] xl:left-[8.5%] w-[74px] lg:w-[104px] xl:w-[117px] opacity-90"
      >
        {bottomLeft ? (
          <SafeMediaImage
            asset={{ secureUrl: bottomLeft, altText: floatingImages?.[2]?.alt || "" }}
            alt={floatingImages?.[2]?.alt || ""}
            width={117}
            height={117}
            className="w-full h-auto drop-shadow-md"
          />
        ) : (
          <Image
            src={FloatBottomLeft}
            alt=""
            className="w-full h-auto drop-shadow-md"
          />
        )}
      </div>

      {/* Top-Right 3D Floating Element */}
      <div
        data-parallax-y="-14"
        className="hidden md:block absolute top-[72px] lg:top-[110px] right-[4%] lg:right-[8%] xl:right-[10%] w-[86px] lg:w-[118px] xl:w-[134px] opacity-95"
      >
        {topRight ? (
          <SafeMediaImage
            asset={{ secureUrl: topRight, altText: floatingImages?.[1]?.alt || "" }}
            alt={floatingImages?.[1]?.alt || ""}
            width={134}
            height={134}
            className="w-full h-auto drop-shadow-md"
            priority
          />
        ) : (
          <Image
            src={FloatTopRight}
            alt=""
            className="w-full h-auto drop-shadow-md"
            priority
          />
        )}
      </div>

      {/* Mid-Right Vector Target Graphic */}
      <div
        data-parallax-y="20"
        className="hidden md:block absolute top-[46%] right-[4%] lg:right-[8%] xl:right-[11%] w-[64px] lg:w-[82px] xl:w-[92px] opacity-95"
      >
        <Image src={HeroTarget} alt="" className="w-full h-auto" />
      </div>

      {/* Bottom-Right 3D Floating Element */}
      <div
        data-parallax-y="-18"
        className="hidden md:block absolute bottom-[36px] lg:bottom-[64px] right-[4%] lg:right-[10%] xl:right-[13.5%] w-[88px] lg:w-[124px] xl:w-[140px] opacity-90"
      >
        {bottomRight ? (
          <SafeMediaImage
            asset={{ secureUrl: bottomRight, altText: floatingImages?.[3]?.alt || "" }}
            alt={floatingImages?.[3]?.alt || ""}
            width={140}
            height={140}
            className="w-full h-auto drop-shadow-md"
          />
        ) : (
          <Image
            src={FloatBottomRight}
            alt=""
            className="w-full h-auto drop-shadow-md"
          />
        )}
      </div>
    </div>
  );
}

/**
 * Mobile V-shaped 3-row floating 3D icon showcase below the CTA (Figma 65229:7641-7643).
 */
export function HeroFloatingAssetsMobile() {
  return (
    <div
      aria-hidden="true"
      className="md:hidden relative mt-[16px] -mx-[20px] w-[calc(100%+40px)] min-h-[340px] px-[20px] pt-[96px] pb-[48px] flex flex-col items-center justify-center gap-[26px] overflow-hidden pointer-events-none select-none"
    >
      {/* Pre-masked Mobile Background Curves + Weezard W Watermark (Figma 65229:7605, 430x385) */}
      <Image
        src={MobileHeroBg}
        alt=""
        fill
        className="object-cover object-bottom z-0"
      />

      {/* Row 1 (340px): Top-left & Top-right */}
      <div className="relative z-10 flex items-center justify-between w-full max-w-[340px]">
        <Image src={FloatTopLeft} alt="" className="w-[57px] h-auto drop-shadow-sm" />
        <Image src={FloatTopRight} alt="" className="w-[50px] h-auto drop-shadow-sm" />
      </div>

      {/* Row 2 (271px): Mid-left tilted & Target */}
      <div className="relative z-10 flex items-center justify-between w-full max-w-[271px]">
        <Image src={FloatLeftMid} alt="" className="w-[59px] h-auto -rotate-[15deg] drop-shadow-sm" />
        <Image src={HeroTarget} alt="" className="w-[50px] h-auto" />
      </div>

      {/* Row 3 (200px): Bottom-left & Bottom-right */}
      <div className="relative z-10 flex items-center justify-between w-full max-w-[200px]">
        <Image src={FloatBottomLeft} alt="" className="w-[48px] h-auto drop-shadow-sm" />
        <Image src={FloatBottomRight} alt="" className="w-[50px] h-auto drop-shadow-sm" />
      </div>
    </div>
  );
}
