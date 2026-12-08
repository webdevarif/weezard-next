import type { StaticImageData } from "next/image";
import { HeroDataType } from "../../content";

export interface HeroSectionData extends HeroDataType {
  centerImage?: StaticImageData | string;
  leftImage?: StaticImageData | string;
  rightImage?: StaticImageData | string;
}

export interface HeroSectionProps {
  data?: HeroSectionData;
  className?: string;
}

export interface FloatingCardProps {
  className?: string;
  delay?: number;
}
