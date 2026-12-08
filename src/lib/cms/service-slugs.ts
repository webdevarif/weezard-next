/**
 * @fileoverview Reserved and system service slug guards for the Weezard service builder and public `/services/[slug]` route.
 */

import { SERVICE_TEMPLATE_KEYS } from "@/lib/validation/templates";

/**
 * The 3 seeded canonical service slugs whose URLs are locked against rename or deletion.
 */
export const SYSTEM_SERVICE_SLUGS = SERVICE_TEMPLATE_KEYS;

export type SystemServiceSlug = (typeof SYSTEM_SERVICE_SLUGS)[number];

/**
 * Non-system slugs reserved by static redirects, builder UI routes, and platform paths.
 * Custom services cannot claim these slugs, and the public `[slug]` route returns 404 for them.
 */
export const NON_SYSTEM_RESERVED_SERVICE_SLUGS = [
  "website-development",
  "new",
  "edit",
  "admin",
  "api",
] as const;

export type NonSystemReservedServiceSlug =
  (typeof NON_SYSTEM_RESERVED_SERVICE_SLUGS)[number];

/**
 * All slugs reserved by core services, static redirects, builder routes, and platform paths.
 * Custom services must never claim any of these slugs.
 */
export const RESERVED_SERVICE_SLUGS = [
  ...SYSTEM_SERVICE_SLUGS,
  ...NON_SYSTEM_RESERVED_SERVICE_SLUGS,
] as const;

export type ReservedServiceSlug = (typeof RESERVED_SERVICE_SLUGS)[number];

const SYSTEM_SERVICE_SLUG_SET: ReadonlySet<string> = new Set(
  SYSTEM_SERVICE_SLUGS
);
const NON_SYSTEM_RESERVED_SERVICE_SLUG_SET: ReadonlySet<string> = new Set(
  NON_SYSTEM_RESERVED_SERVICE_SLUGS
);
const RESERVED_SERVICE_SLUG_SET: ReadonlySet<string> = new Set(
  RESERVED_SERVICE_SLUGS
);

function normalizeSlug(slug: string): string {
  return slug.trim().toLowerCase();
}

/**
 * Returns true when `slug` belongs to one of the 3 seeded core services.
 */
export function isSystemServiceSlug(slug: string): boolean {
  return SYSTEM_SERVICE_SLUG_SET.has(normalizeSlug(slug));
}

/**
 * Returns true when `slug` is a non-system reserved service slug (`website-development`, `new`, `edit`, `admin`, `api`).
 */
export function isNonSystemReservedServiceSlug(slug: string): boolean {
  return NON_SYSTEM_RESERVED_SERVICE_SLUG_SET.has(normalizeSlug(slug));
}

/**
 * Returns true when `slug` is reserved and cannot be used by a custom `/services/[slug]` entry.
 */
export function isReservedServiceSlug(slug: string): boolean {
  return RESERVED_SERVICE_SLUG_SET.has(normalizeSlug(slug));
}
