/**
 * @fileoverview `GET` and `POST /api/admin/testimonials` — paginated, filterable testimonial list and manual creation.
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
import { isGooglePlacesConfigured } from "@/lib/validation/env";
import {
  formatTestimonialZodError,
  testimonialCreateSchema,
  testimonialQuerySchema,
  toTestimonialDto,
} from "@/lib/validation/testimonials";

export async function GET(request: NextRequest) {
  try {
    await requireAdminApi();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) {
      return unauthorizedAdminResponse(error.message);
    }
    throw error;
  }

  const rawParams = {
    q: request.nextUrl.searchParams.get("q") || undefined,
    status: request.nextUrl.searchParams.get("status") || undefined,
    source: request.nextUrl.searchParams.get("source") || undefined,
    category: request.nextUrl.searchParams.get("category") || undefined,
    featured: request.nextUrl.searchParams.get("featured") || undefined,
    page: request.nextUrl.searchParams.get("page") || undefined,
    pageSize: request.nextUrl.searchParams.get("pageSize") || undefined,
  };

  const parsed = testimonialQuerySchema.safeParse(rawParams);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatTestimonialZodError(parsed.error) },
      { status: 422 }
    );
  }

  const { q, status, source, category, featured, page, pageSize } = parsed.data;
  const where: Prisma.TestimonialWhereInput = {};

  if (status) {
    where.status = status;
  }

  if (source) {
    where.source = source;
  }

  if (category) {
    where.category = { equals: category, mode: "insensitive" };
  }

  if (featured !== undefined) {
    where.isFeatured = featured;
  }

  if (q) {
    where.OR = [
      { authorName: { contains: q, mode: "insensitive" } },
      { authorRole: { contains: q, mode: "insensitive" } },
      { companyName: { contains: q, mode: "insensitive" } },
      { quote: { contains: q, mode: "insensitive" } },
      { category: { contains: q, mode: "insensitive" } },
    ];
  }

  const [total, rows, orderedIdRows, googleSyncAgg] = await Promise.all([
    prisma.testimonial.count({ where }),
    prisma.testimonial.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.testimonial.findMany({
      select: { id: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.testimonial.aggregate({
      where: { source: "GOOGLE" },
      _max: { syncedAt: true },
    }),
  ]);

  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);
  const lastSyncedAt = googleSyncAgg._max.syncedAt
    ? googleSyncAgg._max.syncedAt.toISOString()
    : null;

  return NextResponse.json({
    items: rows.map(toTestimonialDto),
    allOrderedIds: orderedIdRows.map((row) => row.id),
    total,
    page,
    pageSize,
    totalPages,
    googleSync: {
      configured: isGooglePlacesConfigured(),
      lastSyncedAt,
    },
  });
}

export async function POST(request: NextRequest) {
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

  const parsed = testimonialCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatTestimonialZodError(parsed.error) },
      { status: 422 }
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

  let resolvedSortOrder = sortOrder;
  if (resolvedSortOrder === undefined) {
    const maxSortOrder = await prisma.testimonial.aggregate({
      _max: { sortOrder: true },
    });
    resolvedSortOrder = (maxSortOrder._max.sortOrder ?? -1) + 1;
  }

  const created = await prisma.testimonial.create({
    data: {
      source: "MANUAL",
      externalId: null,
      syncedAt: null,
      authorName,
      authorRole: authorRole ?? null,
      companyName: companyName ?? null,
      category,
      authorAvatarUrl: authorAvatarUrl ?? null,
      rating,
      quote,
      status,
      isFeatured,
      sortOrder: resolvedSortOrder,
    },
  });

  revalidatePublicTestimonialPaths();

  return NextResponse.json(
    { item: toTestimonialDto(created) },
    { status: 201 }
  );
}
