/**
 * DotGridBackground Component
 * 
 * Encapsulates the full-section atmospheric background overlay for the Portfolio section:
 * - Exact Figma 1920x1129 SVG Dot Grid (calibrated to opacity: 0.22 for crisp visibility)
 * - Clean white background matching Figma (ambient gradient glow removed)
 * 
 * Stacking context: Set to z-0 so it renders on top of the section's white background,
 * but cleanly behind the z-10 content.
 */

import React from "react";
import Image from "next/image";
import DotPattern from "../assets/dot-pattern.svg";

export const DotGridBackground: React.FC = () => {
  return (
    <div 
      aria-hidden="true" 
      className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
    >
      {/* Desktop & Mobile Ambient Glows (Figma 62818:1710 & 64684:6063) */}
      <div className="hidden lg:block pointer-events-none absolute inset-0 opacity-30">
        <span className="absolute -top-[80px] left-[12%] w-[506px] h-[506px] rounded-full bg-[#EAD53F] opacity-80 blur-[250px]" />
        <span className="absolute top-[30%] left-[42%] w-[454px] h-[454px] rounded-full bg-[#903DD1] blur-[300px]" />
        <span className="absolute bottom-0 right-[6%] w-[702px] h-[702px] rounded-full bg-[#86DDF1] blur-[300px]" />
      </div>
      <span className="block lg:hidden absolute top-[60px] -right-[60px] w-[230px] h-[230px] rounded-full bg-[#86DDF1] blur-[200px]" />
      {/* Exact Figma SVG Dot Grid (1920x1129) */}
      <Image
        src={DotPattern}
        alt=""
        fill
        className="object-cover object-top opacity-100"
        priority
      />
    </div>
  );
};

