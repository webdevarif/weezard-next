import React from "react";
import Image from "next/image";

/**
 * CaseStudiesWires Component
 * 
 * Renders the 3 exact connecting circuit wires from Figma Frame 1686558382:
 * - Wire 1 (Vector 103 -> wire-problem-red.svg): left 43px, top 24.5px, width 591.5px, height 321px
 * - Wire 2 (Vector 104 -> wire-what-we-did-blue.svg): left 70px, top 62.5px, width 546.5px, height 308.5px
 * - Wire 3 (Vector 105 -> wire-result-purple.svg): left 99px, top 105px, width 502.5px, height 288.5px
 */
export const CaseStudiesWires: React.FC = () => {
  return (
    <>
      {/* Mobile Connecting Wires (Figma 64946:6339..6341) */}
      <svg
        className="lg:hidden absolute top-0 left-0 w-full h-[430px] pointer-events-none select-none z-0"
        viewBox="0 0 390 430"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="dm_mobile_wire_red" x1="369.5" y1="80" x2="49" y2="355" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EE3838" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#EE3838" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="dm_mobile_wire_blue" x1="344.5" y1="172" x2="27.5" y2="385" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#305CD8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#305CD8" stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="dm_mobile_wire_purple" x1="319.5" y1="264" x2="12" y2="415" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#903DD1" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#903DD1" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        {/* Vector 106 (Red: Problem -> Top Card) */}
        <path
          d="M369.5 80V265C369.5 276.046 360.546 285 349.5 285H69C57.9543 285 49 293.954 49 305V355"
          stroke="url(#dm_mobile_wire_red)"
          strokeWidth="1.5"
        />
        {/* Vector 107 (Blue: What We Did -> Middle Card) */}
        <path
          d="M344.5 172V281C344.5 292.046 335.546 301 324.5 301H47.5C36.4543 301 27.5 309.954 27.5 321V385"
          stroke="url(#dm_mobile_wire_blue)"
          strokeWidth="1.5"
        />
        {/* Vector 108 (Purple: Result -> Bottom Card) */}
        <path
          d="M319.5 264V297C319.5 308.046 310.546 317 299.5 317H32C20.9543 317 12 325.954 12 337V415"
          stroke="url(#dm_mobile_wire_purple)"
          strokeWidth="1.5"
        />
      </svg>

      {/* Desktop Connecting Wires */}
      <div className="hidden lg:block absolute inset-0 pointer-events-none select-none z-0">
      {/* Red Wire (Problem -> Top Image Card) */}
      <div className="absolute left-[43px] top-[24.5px] w-[591.5px] h-[321px]">
        <Image
          src="/services/digital-marketing/case-studies/wire-problem-red.svg"
          alt="Problem connection wire"
          width={593}
          height={323}
          className="w-full h-full"
        />
      </div>

      {/* Blue Gradient Wire (What We Did -> Middle Card) */}
      <div className="absolute left-[70px] top-[62.5px] w-[546.5px] h-[308.5px]">
        <Image
          src="/services/digital-marketing/case-studies/wire-what-we-did-blue.svg"
          alt="What We Did connection wire"
          width={548}
          height={311}
          className="w-full h-full"
        />
      </div>

      {/* Purple Gradient Wire (Result -> Bottom Card) */}
      <div className="absolute left-[99px] top-[105px] w-[502.5px] h-[288.5px]">
        <Image
          src="/services/digital-marketing/case-studies/wire-result-purple.svg"
          alt="Result connection wire"
          width={504}
          height={291}
          className="w-full h-full"
        />
      </div>
      </div>
    </>
  );
};

export default CaseStudiesWires;
