/**
 * @fileoverview `PATCH /api/admin/portfolio/reorder` — atomic transactional sortOrder update across all portfolio items.
 */

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { revalidatePublicPortfolioPaths } from "@/lib/cms/portfolio-revalidate";
import { prisma } from "@/lib/db/prisma";
import {
  formatPortfolioZodError,
  portfolioReorderSchema,
  toPortfolioItemSummaryDto,
} from "@/lib/validation/portfolio";

const MEDIA_ASSET_SELECT = {
  id: true,
  secureUrl: true,
  altText: true,
  filename: true,
  mimeType: true,
  width: true,
  height: true,
} as const;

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

  const parsed = portfolioReorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatPortfolioZodError(parsed.error) },
      { status: 422 }
    );
  }

  const { orderedIds } = parsed.data;

  const existingRows = await prisma.portfolioItem.findMany({
    select: { id: true },
  });
  const existingIdSet = new Set(existingRows.map((row) => row.id));

  const hasUnknownId = orderedIds.some((id) => !existingIdSet.has(id));
  if (hasUnknownId) {
    return NextResponse.json(
      { error: "One or more portfolio items were not found." },
      { status: 404 }
    );
  }

  if (orderedIds.length !== existingIdSet.size) {
    return NextResponse.json(
      { error: "Reorder payload must include all existing portfolio items." },
      { status: 422 }
    );
  }

  try {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.portfolioItem.update({
          where: { id },
          data: { sortOrder: index },
        })
      )
    );
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json(
        { error: "One or more portfolio items were not found." },
        { status: 404 }
      );
    }
    throw error;
  }

  revalidatePublicPortfolioPaths();

  const updatedRows = await prisma.portfolioItem.findMany({
    select: {
      id: true,
      slug: true,
      title: true,
      clientName: true,
      category: true,
      summary: true,
      challenge: true,
      solution: true,
      projectUrl: true,
      tags: true,
      isFeatured: true,
      sortOrder: true,
      status: true,
      thumbnailId: true,
      createdAt: true,
      updatedAt: true,
      thumbnail: {
        select: MEDIA_ASSET_SELECT,
      },
      _count: {
        select: { gallery: true },
      },
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({
    items: updatedRows.map(toPortfolioItemSummaryDto),
    orderedIds: updatedRows.map((row) => row.id),
  });
}
