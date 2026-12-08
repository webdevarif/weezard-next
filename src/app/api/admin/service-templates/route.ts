/**
 * @fileoverview `GET /api/admin/service-templates` — lists all seeded `ServiceTemplate` definitions for the Service Builder.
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

  const items = await prisma.serviceTemplate.findMany({
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ items });
}
