/**
 * HeroIllustration Subcomponent
 *
 * Displays the Contact Us hero vector illustration with subtle ambient backdrop
 * and scroll parallax target.
 */

"use client";

import React from "react";
import Image from "next/image";
import HeroArt from "../assets/hero-illustration.svg";

export interface HeroIllustrationProps {
  illustrationRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Renders the hero visual on desktop and tablet/mobile viewports.
 */
export const HeroIllustration: React.FC<HeroIllustrationProps> = ({
  illustrationRef,
}) => {
  return (
    <div
      ref={illustrationRef}
      className="relative flex justify-center lg:justify-end items-center"
    >
      {/* Soft ambient blue glow behind illustration on desktop */}
      <span
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute -top-10 end-4 w-[440px] aspect-square rounded-full bg-[#0068FF]/15 blur-[90px] -z-[1]"
      />
      <div className="relative w-full max-w-[390px] sm:max-w-[460px] lg:max-w-[557px]">
        <Image
          src={HeroArt}
          alt="Weezard team collaboration illustration"
          width={557}
          height={419}
          priority
          className="w-full h-auto object-contain select-none"
        />
      </div>
    </div>
  );
};
