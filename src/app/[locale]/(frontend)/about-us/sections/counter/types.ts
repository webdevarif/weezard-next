/**
 * Counter Section Types
 *
 * Type definitions for metric items rendered inside the About Us Counter banner.
 */

export interface CounterMetric {
  /** Numeric target animated from 0 via GSAP ScrollTrigger */
  value: number;
  /** Optional prefix placed before the formatted number */
  prefix?: string;
  /** Optional suffix placed after the formatted number (e.g., "%", "+", " Weeks") */
  suffix?: string;
  /** Optional decimal places for formatted number */
  decimals?: number;
  /** Human-readable metric description label */
  label: string;
}
