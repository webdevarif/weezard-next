/**
 * @fileoverview Locale-aware cache revalidation helper for public testimonial surfaces and `/admin/testimonials`.
 */

import { revalidatePath } from "next/cache";
import { locales } from "@/lib/i18n/config";

/**
 * Computes all Next.js paths affected when a testimonial is created, updated, reordered, deleted, or synced.
 */
export function getPublicTestimonialRevalidationPaths(): string[] {
  const localePaths = locales.flatMap((locale) => [
    `/${locale}`,
    `/${locale}/reviews`,
  ]);
  return [...localePaths, "/admin/testimonials", "/admin"];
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
 * Revalidates all `next-intl` locale home and reviews routes, plus `/admin/testimonials` and `/admin`.
 */
export function revalidatePublicTestimonialPaths(): void {
  for (const path of getPublicTestimonialRevalidationPaths()) {
    safeRevalidatePath(path);
  }
}
