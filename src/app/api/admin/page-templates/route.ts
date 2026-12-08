/**
 * @fileoverview `GET /api/admin/page-templates` — lists all seeded `PageTemplate` definitions for the Page Builder.
 */

import { NextResponse } from "next/server";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    await requireAdminApi();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) {
      return unauthorizedAdminResponse(error.message);
    }
    throw error;
  }

  const items = await prisma.pageTemplate.findMany({
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ items });
}
