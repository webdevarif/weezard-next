/**
 * @fileoverview Shared helpers for admin navigation and site chrome API routes.
 */

import { NextResponse } from "next/server";
import type { ZodError } from "zod";
import { Prisma } from "@/generated/prisma/client";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export async function guardAdminApi(): Promise<NextResponse | null> {
  try {
    await requireAdminApi();
    return null;
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) {
      return unauthorizedAdminResponse(error.message);
    }
    throw error;
  }
}

export function formatNavigationZodError(error: ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
      return `${path}${issue.message}`;
    })
    .join("; ");
}

export function isPrismaErrorCode(error: unknown, code: string): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return error.code === code;
  }
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === code
  );
}

/**
 * Returns human-readable `SiteChromeConfig` slot names currently referencing `menuId`.
 */
export async function getMenuAssignedSlots(menuId: string): Promise<string[]> {
  const config = await prisma.siteChromeConfig.findUnique({
    where: { key: "default" },
    select: {
      headerMenuId: true,
      footerCol1MenuId: true,
      footerCol2MenuId: true,
      footerLegalMenuId: true,
    },
  });

  if (!config) return [];

  const slots: string[] = [];
  if (config.headerMenuId === menuId) slots.push("Header Menu");
  if (config.footerCol1MenuId === menuId) slots.push("Footer Column 1");
  if (config.footerCol2MenuId === menuId) slots.push("Footer Column 2");
  if (config.footerLegalMenuId === menuId) slots.push("Footer Legal Links");
  return slots;
}
