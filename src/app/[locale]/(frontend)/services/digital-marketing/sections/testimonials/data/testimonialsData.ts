import type { StaticImageData } from "next/image";

export interface TestimonialAuthor {
  name: string;
  role: string;
  avatar: StaticImageData | string;
}

export interface TestimonialItem {
  id: string;
  rating: number;
  content: string;
  author: TestimonialAuthor;
  isFeatured?: boolean;
}

export interface TestimonialsSectionData {
  header: {
    title: string;
    subtitle: string;
  };
  items: TestimonialItem[];
}
