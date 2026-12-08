/**
 * @fileoverview Locale-aware cache revalidation helper for public CMS pages and `/admin/pages`.
 */

import { revalidatePath } from "next/cache";
import { locales } from "@/lib/i18n/config";

/**
 * Computes all Next.js paths affected when a page with `slug` is created, updated, or deleted.
 */
export function getPublicPageRevalidationPaths(slug: string): string[] {
  const normalizedSlug = slug.trim().toLowerCase();
  const localePaths = locales.map((locale) =>
    normalizedSlug === "home" ? `/${locale}` : `/${locale}/${normalizedSlug}`
  );
  return [...localePaths, "/admin/pages"];
}

function safeRevalidatePath(path: string): void {
  try {
    revalidatePath(path);
  } catch (error) {
    // Allow mutations and unit tests outside a Next.js request/static generation store to proceed.
    if (
      error instanceof Error &&
      error.message.includes("static generation store missing")
    ) {
      return;
    }
    console.warn(`[cms] Failed to revalidate path "${path}":`, error);
  }
}

/**
 * Revalidates all `next-intl` locale routes (`/${locale}` for `home`, `/${locale}/${slug}` otherwise)
 * as well as `/admin/pages`.
 */
export function revalidatePublicPagePaths(slug: string): void {
  for (const path of getPublicPageRevalidationPaths(slug)) {
    safeRevalidatePath(path);
  }
}
