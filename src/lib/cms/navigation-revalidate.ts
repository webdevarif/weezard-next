/**
 * @fileoverview Locale-aware cache revalidation helper for public Header/Footer
 * navigation and `/admin/navigation`.
 */

import { revalidatePath } from "next/cache";
import { locales } from "@/lib/i18n/config";

function safeRevalidatePath(
  path: string,
  type?: "page" | "layout"
): void {
  try {
    revalidatePath(path, type);
  } catch (error) {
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
 * Revalidates all `next-intl` locale layouts (`en`, `pt`) and `/admin/navigation`
 * after any menu or site chrome mutation.
 */
export function revalidateSiteChromeLayouts(): void {
  for (const locale of locales) {
    safeRevalidatePath(`/${locale}`, "layout");
  }
  safeRevalidatePath("/admin/navigation");
}
