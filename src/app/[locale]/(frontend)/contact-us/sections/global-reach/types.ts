/**
 * Type definitions for the Global Reach world map section.
 */

import { StaticImageData } from "next/image";

export interface OfficeLocation {
  id: string;
  country: string;
  address: string;
  phone: string;
  phoneHref: string;
  flagImage?: StaticImageData | string;
  flagVariant?: "bangladesh";
  /** Desktop coordinates (% relative to the 1320x661 map container) */
  position: {
    left: string;
    top: string;
  };
}
