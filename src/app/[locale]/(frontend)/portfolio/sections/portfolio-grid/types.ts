/**
 * Portfolio Grid Section Type Definitions
 *
 * Defines TypeScript interfaces for portfolio categories, project items,
 * category filter bar props, portfolio cards, and pagination controls.
 */

import { StaticImageData } from "next/image";

export type PortfolioCategory =
  | "All"
  | "Website Design"
  | "Web Development"
  | "Digital Marketing"
  | "SEO"
  | "Design Branding"
  | "Social Media"
  | "Marketing";

export interface PortfolioProject {
  /** Unique project identifier */
  id: string;
  /** Route slug for /portfolio/[slug] */
  slug: string;
  /** Project display title */
  title: string;
  /** Assigned portfolio category */
  category: Exclude<PortfolioCategory, "All">;
  /** Optimized project thumbnail image */
  image: StaticImageData;
}

export interface CategoryFilterBarProps {
  /** Ordered list of filter categories */
  categories: readonly PortfolioCategory[];
  /** Currently active category filter */
  activeCategory: PortfolioCategory;
  /** Callback fired when user selects a category */
  onSelectCategory: (category: PortfolioCategory) => void;
}

export interface PortfolioCardProps {
  /** Portfolio project item */
  project: PortfolioProject;
}

export interface PortfolioPaginationProps {
  /** Active 1-based page number */
  currentPage: number;
  /** Total available pages */
  totalPages: number;
  /** Callback fired when page changes */
  onPageChange: (page: number) => void;
}
