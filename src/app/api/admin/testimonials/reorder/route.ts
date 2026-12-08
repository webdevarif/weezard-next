/**
 * @fileoverview `PATCH /api/admin/testimonials/reorder` — atomic transactional sortOrder update across all testimonials.
 */

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { revalidatePublicTestimonialPaths } from "@/lib/cms/testimonial-revalidate";
import { prisma } from "@/lib/db/prisma";
import {
  formatTestimonialZodError,
  testimonialReorderSchema,
  toTestimonialDto,
} from "@/lib/validation/testimonials";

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

  const parsed = testimonialReorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatTestimonialZodError(parsed.error) },
      { status: 422 }
    );
  }

  const { orderedIds } = parsed.data;

  const existingRows = await prisma.testimonial.findMany({
    select: { id: true },
  });
  const existingIdSet = new Set(existingRows.map((row) => row.id));

  const hasUnknownId = orderedIds.some((id) => !existingIdSet.has(id));
  if (hasUnknownId) {
    return NextResponse.json(
      { error: "One or more testimonials were not found." },
      { status: 404 }
    );
  }

  if (orderedIds.length !== existingIdSet.size) {
    return NextResponse.json(
      { error: "Reorder payload must include all existing testimonials." },
      { status: 422 }
    );
  }

  try {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.testimonial.update({
          where: { id },
          data: { sortOrder: index },
        })
      )
    );
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json(
        { error: "One or more testimonials were not found." },
        { status: 404 }
      );
    }
    throw error;
  }

  revalidatePublicTestimonialPaths();

  const updatedRows = await prisma.testimonial.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({
    items: updatedRows.map(toTestimonialDto),
    orderedIds: updatedRows.map((row) => row.id),
  });
}
