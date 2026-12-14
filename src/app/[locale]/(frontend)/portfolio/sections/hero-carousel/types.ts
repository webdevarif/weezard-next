/**
 * Hero Carousel Section Type Definitions
 *
 * Defines interfaces for the featured portfolio slides displayed in the
 * Portfolio Index Hero Carousel section.
 */

import { StaticImageData } from "next/image";

export interface FeaturedSlide {
  /** Unique slide identifier */
  id: string;
  /** Target portfolio detail slug for routing to /portfolio/[slug] */
  slug: string;
  /** Featured project title */
  title: string;
  /** Primary project discipline / category label */
  category: string;
  /** Lead designer or creator attribution */
  author: string;
  /** Optimized static image asset, CMS URL, or null when no thumbnail is set */
  image: StaticImageData | string | null;
}

export interface CarouselNavButtonProps {
  /** Navigation direction */
  direction: "prev" | "next";
  /** Visual variant matching Figma (outline navy on left, solid blue on right) */
  variant?: "outline" | "solid";
  /** Click handler */
  onClick: () => void;
  /** Accessible button label */
  ariaLabel: string;
  /** Optional additional positioning classes */
  className?: string;
}

export interface FeaturedSlideCardProps {
  /** Featured slide data */
  slide: FeaturedSlide;
}
