/**
 * Our Approach Section Types
 *
 * Type definitions for each alternating process step card in the Our Approach section.
 */

import type { StaticImageData } from "next/image";

export interface ApproachStep {
  /** 1-based step number label (e.g., "step 1") */
  stepLabel: string;
  /** Step title displayed inside the inner navy card */
  title: string;
  /** Imported SVG icon asset or CMS media URL */
  icon: StaticImageData | string;
  /** Alternating placement of the title box: top on odd steps, bottom on even steps */
  titlePosition: "top" | "bottom";
  /** Curved dashed connector SVG matching step layout */
  connector: StaticImageData | string;
}
