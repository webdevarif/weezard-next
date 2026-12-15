/**
 * @fileoverview Reserved pricing slug guards for the Weezard pricing plans manager.
 */

/**
 * Slugs reserved by admin UI routes and platform paths.
 * Pricing plans cannot claim these slugs.
 */
export const RESERVED_PRICING_SLUGS = ["new", "edit", "admin", "api"] as const;

export type ReservedPricingSlug = (typeof RESERVED_PRICING_SLUGS)[number];

const RESERVED_PRICING_SLUG_SET: ReadonlySet<string> = new Set(
  RESERVED_PRICING_SLUGS
);

function normalizeSlug(slug: string): string {
  return slug.trim().toLowerCase();
}

/**
 * Returns true when `slug` is reserved and cannot be used by a pricing plan.
 */
export function isReservedPricingSlug(slug: string): boolean {
  return RESERVED_PRICING_SLUG_SET.has(normalizeSlug(slug));
}
