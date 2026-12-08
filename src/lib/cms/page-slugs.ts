/**
 * @fileoverview Reserved and system page slug guards for the Weezard page builder and public `[slug]` route.
 */

import { PAGE_TEMPLATE_KEYS } from "@/lib/validation/templates";

/**
 * The 8 seeded core marketing page slugs whose URLs are locked against rename or deletion.
 */
export const SYSTEM_PAGE_SLUGS = PAGE_TEMPLATE_KEYS;

export type SystemPageSlug = (typeof SYSTEM_PAGE_SLUGS)[number];

/**
 * All slugs reserved by core pages, existing static routes, locales, and platform paths.
 * Custom pages must never claim any of these slugs.
 */
export const RESERVED_PAGE_SLUGS = [
  ...SYSTEM_PAGE_SLUGS,
  "blogs",
  "en",
  "pt",
  "admin",
  "api",
  "_next",
  "_vercel",
  "seed-assets",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  "manifest.webmanifest",
  "site.webmanifest",
] as const;

export type ReservedPageSlug = (typeof RESERVED_PAGE_SLUGS)[number];

const SYSTEM_PAGE_SLUG_SET: ReadonlySet<string> = new Set(SYSTEM_PAGE_SLUGS);
const RESERVED_PAGE_SLUG_SET: ReadonlySet<string> = new Set(RESERVED_PAGE_SLUGS);

function normalizeSlug(slug: string): string {
  return slug.trim().toLowerCase();
}

/**
 * Returns true when `slug` belongs to one of the 8 core marketing pages.
 */
export function isSystemPageSlug(slug: string): boolean {
  return SYSTEM_PAGE_SLUG_SET.has(normalizeSlug(slug));
}

/**
 * Returns true when `slug` is reserved and cannot be used by a custom `[slug]` page.
 */
export function isReservedPageSlug(slug: string): boolean {
  return RESERVED_PAGE_SLUG_SET.has(normalizeSlug(slug));
}
