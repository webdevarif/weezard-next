/**
 * @fileoverview Reserved blog slug guards for the Weezard blog manager and public `/blog/[slug]` route.
 */

/**
 * Slugs reserved by admin UI routes and platform paths.
 * Blog posts cannot claim these slugs, and the public `/blog/[slug]` route returns 404 for them.
 */
export const RESERVED_BLOG_SLUGS = ["new", "edit", "admin", "api"] as const;

export type ReservedBlogSlug = (typeof RESERVED_BLOG_SLUGS)[number];

const RESERVED_BLOG_SLUG_SET: ReadonlySet<string> = new Set(
  RESERVED_BLOG_SLUGS
);

function normalizeSlug(slug: string): string {
  return slug.trim().toLowerCase();
}

/**
 * Returns true when `slug` is reserved and cannot be used by a `/blog/[slug]` post.
 */
export function isReservedBlogSlug(slug: string): boolean {
  return RESERVED_BLOG_SLUG_SET.has(normalizeSlug(slug));
}
