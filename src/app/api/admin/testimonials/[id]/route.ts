/**
 * @fileoverview `GET`, `PATCH`, and `DELETE /api/admin/testimonials/[id]` handlers.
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
  testimonialUpdateSchema,
  toTestimonialDto,
} from "@/lib/validation/testimonials";

type RouteContext = {
  params: Promise<{ id: string }>;
};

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

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    await requireAdminApi();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) {
      return unauthorizedAdminResponse(error.message);
    }
    throw error;
  }

  const { id } = await context.params;

  const existing = await prisma.testimonial.findUnique({
    where: { id },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Testimonial not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ item: toTestimonialDto(existing) });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await requireAdminApi();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) {
      return unauthorizedAdminResponse(error.message);
    }
    throw error;
  }

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 422 }
    );
  }

  const parsed = testimonialUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatTestimonialZodError(parsed.error) },
      { status: 422 }
    );
  }

  const existing = await prisma.testimonial.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Testimonial not found." },
      { status: 404 }
    );
  }

  const {
    authorName,
    authorRole,
    companyName,
    category,
    authorAvatarUrl,
    rating,
    quote,
    status,
    isFeatured,
    sortOrder,
  } = parsed.data;

  const updateData: Prisma.TestimonialUncheckedUpdateInput = {};

  if (authorName !== undefined) {
    updateData.authorName = authorName;
  }
  if (authorRole !== undefined) {
    updateData.authorRole = authorRole;
  }
  if (companyName !== undefined) {
    updateData.companyName = companyName;
  }
  if (category !== undefined) {
    updateData.category = category;
  }
  if (authorAvatarUrl !== undefined) {
    updateData.authorAvatarUrl = authorAvatarUrl;
  }
  if (rating !== undefined) {
    updateData.rating = rating;
  }
  if (quote !== undefined) {
    updateData.quote = quote;
  }
  if (status !== undefined) {
    updateData.status = status;
  }
  if (isFeatured !== undefined) {
    updateData.isFeatured = isFeatured;
  }
  if (sortOrder !== undefined) {
    updateData.sortOrder = sortOrder;
  }

  try {
    const updated = await prisma.testimonial.update({
      where: { id },
      data: updateData,
    });

    revalidatePublicTestimonialPaths();

    return NextResponse.json({ item: toTestimonialDto(updated) });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json(
        { error: "Testimonial not found." },
        { status: 404 }
      );
    }
    throw error;
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    await requireAdminApi();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) {
      return unauthorizedAdminResponse(error.message);
    }
    throw error;
  }

  const { id } = await context.params;

  const existing = await prisma.testimonial.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Testimonial not found." },
      { status: 404 }
    );
  }

  try {
    await prisma.testimonial.delete({ where: { id } });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json(
        { error: "Testimonial not found." },
        { status: 404 }
      );
    }
    throw error;
  }

  revalidatePublicTestimonialPaths();

  return NextResponse.json({ deleted: true, id });
}
