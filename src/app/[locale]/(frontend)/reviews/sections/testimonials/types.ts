/**
 * Testimonials Section Types
 *
 * Defines category filter values and individual client review items
 * for the Reviews page testimonial grid.
 */

import { type StaticImageData } from "next/image";

export type ReviewCategory =
  | "All"
  | "Website Design"
  | "Web Development"
  | "Digital Marketing";

export interface ReviewItem {
  /** Unique identifier for React keys and pagination tracking. */
  id: string;
  /** Service category used by the filter tabs. */
  category: string;
  /** Star rating from 1 to 5. */
  rating: number;
  /** Client testimonial quote. */
  quote: string;
  /** Client full name. */
  name: string;
  /** Client job title or company role. */
  role: string;
  /** Client portrait image (static asset, remote/local URL, or null for initials fallback). */
  avatar: StaticImageData | string | null;
  /** Marks elevated featured card styling (soft blue shadow, no border). */
  featured?: boolean;
}
