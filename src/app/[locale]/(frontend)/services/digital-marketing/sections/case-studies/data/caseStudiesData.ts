import type { StaticImageData } from "next/image";

export interface CaseStudyTabItem {
  id: string;
  label: string;
  bgColor: string;
  borderColor: string;
  title?: string;
  summary?: string;
  metrics?: string[];
  image?: StaticImageData | string;
}

export interface CaseStudiesSectionData {
  header: {
    title: string;
    subtitle: string;
    cta?: {
      label: string;
      href: string;
    };
  };
  tabs: CaseStudyTabItem[];
  image: StaticImageData | string;
}
