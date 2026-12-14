/**
 * @fileoverview Locale-aware cache revalidation helper for public pricing surfaces and `/admin/pricing`.
 */

import { revalidatePath } from "next/cache";
import { locales } from "@/lib/i18n/config";

/**
 * Computes all Next.js paths affected when a pricing plan is created, updated, reordered, or deleted.
 */
export function getPublicPricingRevalidationPaths(): string[] {
  const localePaths = locales.flatMap((locale) => [
    `/${locale}`,
    `/${locale}/pricing`,
    `/${locale}/services`,
  ]);
  return [...localePaths, "/admin/pricing"];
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
 * Revalidates all `next-intl` locale home, pricing, and services routes, plus `/admin/pricing`.
 */
export function revalidatePublicPricingPaths(): void {
  for (const path of getPublicPricingRevalidationPaths()) {
    safeRevalidatePath(path);
  }
}
