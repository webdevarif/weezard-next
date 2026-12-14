/**
 * @fileoverview Locale-aware cache revalidation helper for public CMS blog routes, home teasers, and `/admin/blog`.
 */

import { revalidatePath } from "next/cache";
import { locales } from "@/lib/i18n/config";

/**
 * Computes all Next.js paths affected when a blog post with `slug` is created, updated, or deleted.
 */
export function getPublicBlogRevalidationPaths(slug: string): string[] {
  const normalizedSlug = slug.trim().toLowerCase();
  const localePaths = locales.flatMap((locale) => [
    `/${locale}/blog`,
    `/${locale}/blog/${normalizedSlug}`,
    `/${locale}/blogs`,
    `/${locale}/blogs/${normalizedSlug}`,
    `/${locale}`,
  ]);
  return [...localePaths, "/admin/blog"];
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
 * Revalidates all `next-intl` locale blog routes, legacy `/blogs` redirects, home teasers,
 * and `/admin/blog`.
 */
export function revalidatePublicBlogPaths(slug: string): void {
  for (const path of getPublicBlogRevalidationPaths(slug)) {
    safeRevalidatePath(path);
  }
}
