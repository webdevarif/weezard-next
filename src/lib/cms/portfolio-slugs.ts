/**
 * @fileoverview Reserved portfolio slug guards for the Weezard portfolio manager and public `/portfolio/[slug]` route.
 */

/**
 * Slugs reserved by admin UI routes and platform paths.
 * Portfolio items cannot claim these slugs, and the public `/portfolio/[slug]` route returns 404 for them.
 */
export const RESERVED_PORTFOLIO_SLUGS = ["new", "edit", "admin", "api"] as const;

export type ReservedPortfolioSlug = (typeof RESERVED_PORTFOLIO_SLUGS)[number];

const RESERVED_PORTFOLIO_SLUG_SET: ReadonlySet<string> = new Set(
  RESERVED_PORTFOLIO_SLUGS
);

function normalizeSlug(slug: string): string {
  return slug.trim().toLowerCase();
}

/**
 * Returns true when `slug` is reserved and cannot be used by a `/portfolio/[slug]` item.
 */
export function isReservedPortfolioSlug(slug: string): boolean {
  return RESERVED_PORTFOLIO_SLUG_SET.has(normalizeSlug(slug));
}
