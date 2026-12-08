import type { StaticImageData } from "next/image";
import type { FaqDataProps } from "@/app/[locale]/components/sections/Faq/types";

/**
 * Single metadata entry displayed in the hero frosted bar and overview table.
 */
export interface CaseStudyMetaItem {
  label: string;
  value: string;
  href?: string;
}

/**
 * Hero section configuration for a single portfolio case study.
 */
export interface CaseStudyHeroData {
  title: string;
  backgroundImage: StaticImageData | string | null;
  metadata: CaseStudyMetaItem[];
}

/**
 * Project overview section configuration (key insight, narrative, metadata list).
 */
export interface ProjectOverviewData {
  heading: string;
  paragraphs: string[];
  deliverables?: string[];
  metadata: CaseStudyMetaItem[];
}

/**
 * Features showcase section configuration (heading, copy, comparison banner).
 */
export interface FeaturesShowcaseData {
  heading: string;
  paragraphs: string[];
  bannerImage: StaticImageData | string | null;
  bannerAlt: string;
}

/**
 * Individual image item inside the Opportunity stacked gallery.
 */
export interface OpportunityImage {
  src: StaticImageData | string;
  alt: string;
}

/**
 * Opportunity section configuration (heading, narrative, stacked gallery).
 */
export interface OpportunityData {
  heading: string;
  paragraphs: string[];
  images: OpportunityImage[];
}

/**
 * Complete data contract for the Portfolio Single (Case Study) page.
 */
export interface CaseStudyPageData {
  hero: CaseStudyHeroData;
  overview: ProjectOverviewData;
  features: FeaturesShowcaseData;
  opportunity: OpportunityData;
  faqs: FaqDataProps;
}
