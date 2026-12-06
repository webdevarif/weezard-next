"use client";

import React from "react";
import { motion } from "framer-motion";

/**
 * HeroDashFlightPath Component
 *
 * Matches Figma `65379:6802` (`Vector 79` `64784:4133` + Paper Airplane `64829:7574`):
 * - Uses CSS `offsetPath` on the paper airplane so it stays 100% locked onto the exact
 *   cubic Bezier trajectory curve with automatic tangent rotation.
 * - Dashed trail (`strokeWidth=3`, `#903DD1 -> #305CD8 -> #0067FF`) reveals in lockstep
 *   behind the plane via `pathLength` mask, then settles into a gentle hover.
 */
export const HeroDashFlightPath: React.FC = () => {
  // Exact Figma Vector 79 arc (viewBox 0 0 1920 800):
  // Starts at left card edge (91, 466), crests at (960, 75), lands at (1536, 268)
  const trajectoryCurve =
    "M 91 466 C 430 155, 720 75, 960 75 C 1200 75, 1360 135, 1500 232";

  const flightDuration = 2.2;
  const flightEase = [0.22, 1, 0.36, 1] as const;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10 hidden md:block select-none">
      <svg
        viewBox="0 0 1920 800"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full object-cover select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient
            id="flightDashGrad"
            x1="91"
            y1="260"
            x2="1536"
            y2="268"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#903DD1" stopOpacity="0.35" />
            <stop offset="0.55" stopColor="#305CD8" stopOpacity="0.9" />
            <stop offset="1" stopColor="#0067FF" stopOpacity="1" />
          </linearGradient>

          {/* Paper airplane gradients */}
          <linearGradient
            id="planeGrad0"
            x1="14.2521"
            y1="29.1164"
            x2="28.2636"
            y2="40.0341"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#E7ECFF" />
            <stop offset="1" stopColor="#C2D5FF" />
          </linearGradient>
          <linearGradient
            id="planeGrad1"
            x1="107.772"
            y1="65.8306"
            x2="29.5986"
            y2="39.3118"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#C7B0FE" />
            <stop offset="1" stopColor="#305CD8" />
          </linearGradient>
          <linearGradient
            id="planeGrad2"
            x1="74.6509"
            y1="51.1939"
            x2="-12.0329"
            y2="14.526"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#C7B0FE" />
            <stop offset="1" stopColor="#305CD8" />
          </linearGradient>

          {/* Mask revealing dashed trajectory strictly behind the plane */}
          <mask id="trajectoryTrailMask" maskUnits="userSpaceOnUse">
            <motion.path
              d={trajectoryCurve}
              stroke="#FFFFFF"
              strokeWidth="36"
              strokeLinecap="round"
              fill="none"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{
                duration: flightDuration,
                ease: flightEase,
              }}
            />
          </mask>
        </defs>

        {/* Crisp 3px Dashed Trajectory matching Figma Vector 79 */}
        <g mask="url(#trajectoryTrailMask)">
          <motion.path
            d={trajectoryCurve}
            stroke="url(#flightDashGrad)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="12 14"
            fill="none"
            initial={{ strokeDashoffset: 0 }}
            animate={{ strokeDashoffset: [0, -260] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        </g>

        {/* Paper Airplane locked 100% to the Bezier curve via CSS offset-path */}
        <style>{`
          @keyframes weezardPlaneFlight {
            0% {
              offset-distance: 0%;
              opacity: 0;
              transform: scale(0.75);
            }
            12% {
              opacity: 1;
            }
            100% {
              offset-distance: 100%;
              opacity: 1;
              transform: scale(1);
            }
          }
          @keyframes weezardPlaneFloat {
            0%, 100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-6px);
            }
          }
          .weezard-plane-follower {
            offset-path: path("${trajectoryCurve}");
            offset-rotate: auto 0deg;
            offset-distance: 100%;
            animation: weezardPlaneFlight ${flightDuration}s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          .weezard-plane-bob {
            animation: weezardPlaneFloat 4s ease-in-out ${flightDuration}s infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .weezard-plane-follower,
            .weezard-plane-bob {
              animation: none;
              offset-distance: 100%;
              opacity: 1;
            }
          }
        `}</style>
        <g className="weezard-plane-follower">
          <g className="weezard-plane-bob">
            {/* Orient nose (+X along tangent; natural SVG angle is ~+17deg) & center at anchor */}
            <g transform="translate(-52, -38) rotate(-17 52 38)">
              <path
                d="M26.1929 42.5261C26.1043 42.6716 25.9289 42.7332 25.7715 42.6706L9.25184 36.0702C9.22211 36.064 9.19533 36.0444 9.16889 36.0218C9.07922 35.9513 9.0308 35.8366 9.0451 35.7181C9.05996 35.5662 9.17937 35.4454 9.32614 35.4232L31.7119 32.0621C31.8443 32.046 31.972 32.1023 32.0441 32.2089C32.1162 32.3154 32.1233 32.4605 32.0552 32.5702L26.1929 42.5261Z"
                fill="url(#planeGrad0)"
              />
              <path
                d="M34.2796 6.9885L35.6613 25.1123L17.4304 56.0747L17.7057 56.5801L91.2453 60.865C91.3858 60.8726 91.5161 60.7924 91.5724 60.6647C91.6324 60.5314 91.5988 60.3773 91.4954 60.2795L34.848 6.72003L34.2796 6.9885Z"
                fill="url(#planeGrad1)"
              />
              <path
                d="M74.7145 50.6242C74.632 50.784 74.4476 50.8446 74.2845 50.7784L31.7205 32.7443L9.43015 36.0945C9.33474 36.1054 9.24488 36.079 9.1706 36.0208C9.1174 35.9786 9.07081 35.9174 9.05155 35.8423C9.00696 35.678 9.09252 35.5048 9.25284 35.4416L35.8846 24.8803C35.9862 24.8396 36.1034 24.8522 36.196 24.9093L74.6007 50.1864C74.7538 50.288 74.7958 50.4764 74.7129 50.6255L74.7145 50.6242Z"
                fill="url(#planeGrad2)"
              />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
};
