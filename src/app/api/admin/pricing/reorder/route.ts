/**
 * @fileoverview `PATCH /api/admin/pricing/reorder` — atomic transactional sortOrder update across all pricing plans.
 */

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { revalidatePublicPricingPaths } from "@/lib/cms/pricing-revalidate";
import { prisma } from "@/lib/db/prisma";
import {
  formatPricingZodError,
  pricingReorderSchema,
  toPricingPlanDto,
} from "@/lib/validation/pricing";

function isPrismaErrorCode(error: unknown, code: string): boolean {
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

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminApi();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) {
      return unauthorizedAdminResponse(error.message);
    }
    throw error;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 422 }
    );
  }

  const parsed = pricingReorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatPricingZodError(parsed.error) },
      { status: 422 }
    );
  }

  const { orderedIds } = parsed.data;

  const existingRows = await prisma.pricingPlan.findMany({
    select: { id: true },
  });
  const existingIdSet = new Set(existingRows.map((row) => row.id));

  const hasUnknownId = orderedIds.some((id) => !existingIdSet.has(id));
  if (hasUnknownId) {
    return NextResponse.json(
      { error: "One or more pricing plans were not found." },
      { status: 404 }
    );
  }

  if (orderedIds.length !== existingIdSet.size) {
    return NextResponse.json(
      { error: "Reorder payload must include all existing pricing plans." },
      { status: 422 }
    );
  }

  try {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.pricingPlan.update({
          where: { id },
          data: { sortOrder: index },
        })
      )
    );
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json(
        { error: "One or more pricing plans were not found." },
        { status: 404 }
      );
    }
    throw error;
  }

  revalidatePublicPricingPaths();

  const updatedRows = await prisma.pricingPlan.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({
    items: updatedRows.map(toPricingPlanDto),
  });
}
