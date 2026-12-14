/**
 * @fileoverview Locale-aware cache revalidation helper for public CMS services and `/admin/services`.
 */

import { revalidatePath } from "next/cache";
import { locales } from "@/lib/i18n/config";

/**
 * Computes all Next.js paths affected when a service with `slug` is created, updated, or deleted.
 */
export function getPublicServiceRevalidationPaths(slug: string): string[] {
  const normalizedSlug = slug.trim().toLowerCase();
  const localePaths = locales.flatMap((locale) => [
    `/${locale}/services/${normalizedSlug}`,
    `/${locale}/services`,
  ]);
  return [...localePaths, "/admin/services"];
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
 * Revalidates all `next-intl` locale service routes (`/${locale}/services/${slug}` and `/${locale}/services`)
 * as well as `/admin/services`.
 */
export function revalidatePublicServicePaths(slug: string): void {
  for (const path of getPublicServiceRevalidationPaths(slug)) {
    safeRevalidatePath(path);
  }
}
