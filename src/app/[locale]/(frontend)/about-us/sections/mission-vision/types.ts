/**
 * Mission & Vision Section Types
 *
 * Data contracts for Vision/Mission cards and Core Value cards.
 */

import type { StaticImageData } from "next/image";

export interface MissionVisionItem {
  title: string;
  description: string;
  icon: StaticImageData | string;
  iconAlt: string;
  elevated?: boolean;
}

export interface CoreValueItem {
  title: string;
  description: string;
  icon: string;
  featured?: boolean;
}
