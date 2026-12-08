/**
 * @fileoverview Cache revalidation helpers for `/admin` and `/admin/leads*` routes.
 */

import { revalidatePath } from "next/cache";

/**
 * Returns the admin paths affected when a lead is created, updated, or deleted.
 */
export function getLeadRevalidationPaths(leadId?: string): string[] {
  const paths = ["/admin", "/admin/leads"];
  if (leadId && leadId.trim().length > 0) {
    paths.push(`/admin/leads/${leadId}`);
  }
  return paths;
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
 * Revalidates `/admin`, `/admin/leads`, and an optional `/admin/leads/[id]` detail page.
 */
export function revalidateLeadPaths(leadId?: string): void {
  for (const path of getLeadRevalidationPaths(leadId)) {
    safeRevalidatePath(path);
  }
}
