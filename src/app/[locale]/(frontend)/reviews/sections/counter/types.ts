/**
 * Counter Section Types
 *
 * Defines the data structure for each metric item displayed in the
 * Reviews page Counter banner.
 */

export interface StatItem {
  /** Unique key for React rendering and GSAP targeting. */
  id: string;
  /** Numeric target value for the GSAP count-up animation. */
  targetValue: number;
  /** Optional prefix before animated number. */
  prefix?: string;
  /** Suffix appended after the animated number (e.g. "%", "+", " Weeks"). */
  suffix: string;
  /** Decimal precision for animated number. */
  decimals?: number;
  /** Initial / reduced-motion display string. */
  initialDisplay: string;
  /** Descriptive metric label shown below the number. */
  label: string;
}
