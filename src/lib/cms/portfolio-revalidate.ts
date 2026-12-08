/**
 * @fileoverview Locale-aware cache revalidation helper for public portfolio routes, home showcase, and `/admin/portfolio`.
 */

import { revalidatePath } from "next/cache";
import { locales } from "@/lib/i18n/config";

/**
 * Computes all Next.js paths affected when a portfolio item is created, updated, reordered, or deleted.
 */
export function getPublicPortfolioRevalidationPaths(slug?: string): string[] {
  const normalizedSlug = slug?.trim().toLowerCase();
  const localePaths = locales.flatMap((locale) => {
    const paths = [`/${locale}`, `/${locale}/portfolio`];
    if (normalizedSlug) {
      paths.push(`/${locale}/portfolio/${normalizedSlug}`);
    }
    return paths;
  });
  return [...localePaths, "/admin/portfolio"];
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
 * Revalidates all `next-intl` locale home and portfolio routes (plus detail route when `slug` is provided),
 * and `/admin/portfolio`.
 */
export function revalidatePublicPortfolioPaths(slug?: string): void {
  for (const path of getPublicPortfolioRevalidationPaths(slug)) {
    safeRevalidatePath(path);
  }
}
