import React from "react";
import Image, { type StaticImageData } from "next/image";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import weezardLogoImg from "../../../assets/compare table/weezard-white-logo.png";

/**
 * Comparison Table SVG Icons
 * 
 * Pixel-perfect SVG vector icons extracted directly from the Figma design:
 * - CrossIcon (Red X for unsupported features)
 * - CheckIcon (Blue checkmark for standard support)
 * - WarningIcon (Purple warning triangle for limited/variable support)
 * - WeezardCheckIcon (Gold checkmark for Weezard plan inclusions)
 * - LightningIcon (Yellow lightning bolt for table header)
 * - WeezardLogo (Official Weezard brand logo in white with wand & stars)
 */

interface IconProps {
  className?: string;
  size?: number;
}

export const LightningIcon: React.FC<IconProps> = ({ className = "w-6 h-6", size }) => (
  <svg
    viewBox="328 911 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    <path
      d="M340.922 943.001C340.758 943.001 340.593 942.971 340.434 942.907C339.841 942.674 339.496 942.053 339.612 941.426L341.782 929.627H336C335.504 929.627 335.048 929.351 334.818 928.911C334.588 928.471 334.621 927.941 334.904 927.533L345.981 911.573C346.338 911.058 347.008 910.865 347.578 911.098C348.157 911.334 348.494 911.939 348.39 912.554L346.632 923.001H352C352.486 923.001 352.934 923.266 353.169 923.694C353.404 924.122 353.385 924.642 353.124 925.053L342.046 942.386C341.796 942.778 341.366 943.001 340.922 943.001Z"
      fill="#EAD53F"
    />
  </svg>
);

export const CrossIcon: React.FC<IconProps> = ({ className = "w-4 h-4", size }) => (
  <svg
    viewBox="700 1002.5 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    <path
      d="M701.296 1022.52C700.964 1022.52 700.633 1022.39 700.38 1022.14C699.873 1021.63 699.873 1020.81 700.38 1020.3L717.788 1002.9C718.294 1002.39 719.113 1002.39 719.62 1002.9C720.127 1003.4 720.127 1004.22 719.62 1004.73L702.212 1022.14C701.958 1022.39 701.628 1022.52 701.296 1022.52Z"
      fill="#F44336"
    />
    <path
      d="M718.704 1022.52C718.372 1022.52 718.04 1022.39 717.788 1022.14L700.38 1004.73C699.873 1004.22 699.873 1003.4 700.38 1002.9C700.887 1002.39 701.705 1002.39 702.212 1002.9L719.62 1020.3C720.127 1020.81 720.127 1021.63 719.62 1022.14C719.367 1022.39 719.036 1022.52 718.704 1022.52Z"
      fill="#F44336"
    />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ className = "w-4 h-4", size }) => (
  <svg
    viewBox="1000 1002 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    <path
      d="M1003.06 1011.76C1002.71 1011.76 1002.37 1011.86 1002.08 1012.05C1001.79 1012.23 1001.56 1012.49 1001.41 1012.81C1001.26 1013.12 1001.2 1013.47 1001.25 1013.81C1001.29 1014.15 1001.42 1014.47 1001.64 1014.74L1006.29 1020.43C1006.45 1020.64 1006.66 1020.8 1006.9 1020.91C1007.15 1021.01 1007.41 1021.06 1007.67 1021.05C1008.24 1021.02 1008.75 1020.71 1009.07 1020.22L1018.72 1004.68C1018.72 1004.68 1018.72 1004.68 1018.72 1004.68C1018.81 1004.54 1018.78 1004.26 1018.59 1004.09C1018.54 1004.04 1018.48 1004.01 1018.42 1003.98C1018.35 1003.96 1018.28 1003.95 1018.21 1003.95C1018.14 1003.96 1018.07 1003.98 1018.01 1004.01C1017.95 1004.04 1017.89 1004.09 1017.85 1004.14C1017.85 1004.15 1017.84 1004.15 1017.84 1004.15L1008.11 1015.14C1008.07 1015.19 1008.03 1015.22 1007.98 1015.24C1007.93 1015.27 1007.87 1015.28 1007.82 1015.29C1007.76 1015.29 1007.71 1015.28 1007.65 1015.26C1007.6 1015.24 1007.55 1015.21 1007.51 1015.18L1004.28 1012.24C1003.95 1011.93 1003.51 1011.76 1003.06 1011.76Z"
      fill="#305CD8"
    />
  </svg>
);

export const WarningIcon: React.FC<IconProps> = ({ className = "w-4 h-4", size }) => (
  <svg
    viewBox="700 1278.5 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    <path
      d="M709.999 1292.21C709.439 1292.21 708.971 1292.68 708.971 1293.23C708.971 1293.79 709.439 1294.26 709.999 1294.26C710.537 1294.26 711.026 1293.79 711.002 1293.26C711.026 1292.67 710.562 1292.21 709.999 1292.21Z"
      fill="#903DD1"
    />
    <path
      d="M719.513 1295.85C720.159 1294.74 720.163 1293.41 719.522 1292.3L713.083 1281.15C712.446 1280.03 711.295 1279.36 710.004 1279.36C708.713 1279.36 707.562 1280.03 706.924 1281.14L700.478 1292.31C699.837 1293.43 699.841 1294.76 700.49 1295.88C701.132 1296.98 702.279 1297.64 703.561 1297.64H716.422C717.708 1297.64 718.864 1296.97 719.513 1295.85ZM718.115 1295.04C717.758 1295.66 717.125 1296.03 716.418 1296.03H703.557C702.858 1296.03 702.229 1295.67 701.88 1295.06C701.526 1294.45 701.522 1293.72 701.876 1293.1L708.322 1281.95C708.672 1281.33 709.297 1280.97 710.004 1280.97C710.707 1280.97 711.336 1281.34 711.685 1281.95L718.128 1293.11C718.473 1293.71 718.469 1294.43 718.115 1295.04Z"
      fill="#903DD1"
    />
    <path
      d="M709.745 1284.99C709.255 1285.13 708.951 1285.57 708.951 1286.11C708.976 1286.44 708.996 1286.77 709.021 1287.09C709.091 1288.33 709.161 1289.54 709.231 1290.78C709.255 1291.2 709.58 1291.5 710 1291.5C710.419 1291.5 710.748 1291.18 710.768 1290.75C710.768 1290.5 710.768 1290.26 710.793 1290.01C710.838 1289.21 710.888 1288.42 710.933 1287.63C710.957 1287.11 711.003 1286.6 711.027 1286.08C711.027 1285.9 711.003 1285.73 710.933 1285.57C710.723 1285.11 710.234 1284.87 709.745 1284.99Z"
      fill="#903DD1"
    />
  </svg>
);

export const WeezardCheckIcon: React.FC<IconProps> = ({ className = "w-4 h-4", size }) => (
  <svg
    viewBox="1297 1002 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={size ? { width: size, height: size } : undefined}
    aria-hidden="true"
  >
    <path
      d="M1300.06 1011.76C1299.71 1011.76 1299.37 1011.86 1299.08 1012.05C1298.79 1012.23 1298.56 1012.49 1298.41 1012.81C1298.26 1013.12 1298.2 1013.47 1298.25 1013.81C1298.29 1014.15 1298.42 1014.47 1298.64 1014.74L1303.29 1020.43C1303.45 1020.64 1303.66 1020.8 1303.9 1020.91C1304.15 1021.01 1304.41 1021.06 1304.67 1021.05C1305.24 1021.02 1305.75 1020.71 1306.07 1020.22L1315.72 1004.68C1315.72 1004.68 1315.72 1004.68 1315.72 1004.68C1315.81 1004.54 1315.78 1004.26 1315.59 1004.09C1315.54 1004.04 1315.48 1004.01 1315.42 1003.98C1315.35 1003.96 1315.28 1003.95 1315.21 1003.95C1315.14 1003.96 1315.07 1003.98 1315.01 1004.01C1314.95 1004.04 1314.89 1004.09 1314.85 1004.14C1314.85 1004.15 1314.84 1004.15 1314.84 1004.15L1305.11 1015.14C1305.07 1015.19 1305.03 1015.22 1304.98 1015.24C1304.93 1015.27 1304.87 1015.28 1304.82 1015.29C1304.76 1015.29 1304.71 1015.28 1304.65 1015.26C1304.6 1015.24 1304.55 1015.21 1304.51 1015.18L1301.28 1012.24C1300.95 1011.93 1300.51 1011.76 1300.06 1011.76Z"
      fill="#EAD53F"
    />
  </svg>
);

export const WeezardLogo: React.FC<
  IconProps & { logoSrc?: StaticImageData | string }
> = ({ className = "h-9 w-auto", size, logoSrc = weezardLogoImg }) =>
  typeof logoSrc === "string" ? (
    <SafeMediaImage
      asset={{ secureUrl: logoSrc, altText: "Weezard Logo" }}
      alt="Weezard Logo"
      width={162}
      height={50}
      className={`${className} object-contain`}
      priority
    />
  ) : (
    <Image
      src={logoSrc}
      alt="Weezard Logo"
      width={162}
      height={50}
      className={`${className} object-contain`}
      style={size ? { height: size, width: "auto" } : undefined}
      priority
    />
  );
