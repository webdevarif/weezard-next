/**
 * @fileoverview `GET` and `POST /api/admin/pricing` — ordered pricing plan list and validated plan creation.
 */

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { revalidatePublicPricingPaths } from "@/lib/cms/pricing-revalidate";
import { isReservedPricingSlug } from "@/lib/cms/pricing-slugs";
import { prisma } from "@/lib/db/prisma";
import {
  formatPricingZodError,
  pricingPlanCreateSchema,
  pricingQuerySchema,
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
    highlighted: request.nextUrl.searchParams.get("highlighted") || undefined,
  };

  const parsed = pricingQuerySchema.safeParse(rawParams);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatPricingZodError(parsed.error) },
      { status: 422 }
    );
  }

  const { q, status, highlighted } = parsed.data;
  const where: Prisma.PricingPlanWhereInput = {};

  if (status) {
    where.status = status;
  }

  if (highlighted !== undefined) {
    where.isHighlighted = highlighted;
  }

  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { badge: { contains: q, mode: "insensitive" } },
    ];
  }

  const rows = await prisma.pricingPlan.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  const items = rows.map(toPricingPlanDto);

  return NextResponse.json({
    items,
    total: items.length,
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

  const parsed = pricingPlanCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatPricingZodError(parsed.error) },
      { status: 422 }
    );
  }

  const {
    name,
    slug,
    badge,
    description,
    monthlyCents,
    yearlyCents,
    isStartingPrice,
    priceDisplay,
    currency,
    billingLabel,
    features,
    ctaLabel,
    ctaHref,
    isHighlighted,
    sortOrder,
    status,
  } = parsed.data;

  if (isReservedPricingSlug(slug)) {
    return NextResponse.json(
      {
        error: `Slug "${slug}" is reserved and cannot be used for a pricing plan.`,
      },
      { status: 422 }
    );
  }

  const existingBySlug = await prisma.pricingPlan.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (existingBySlug) {
    return NextResponse.json(
      { error: `A pricing plan with slug "${slug}" already exists.` },
      { status: 409 }
    );
  }

  let resolvedSortOrder = sortOrder;
  if (resolvedSortOrder === undefined) {
    const maxSortOrder = await prisma.pricingPlan.aggregate({
      _max: { sortOrder: true },
    });
    resolvedSortOrder = (maxSortOrder._max.sortOrder ?? -1) + 1;
  }

  try {
    const created = await prisma.pricingPlan.create({
      data: {
        name,
        slug,
        badge: badge ?? null,
        description,
        monthlyCents,
        yearlyCents: yearlyCents ?? null,
        isStartingPrice,
        priceDisplay: priceDisplay ?? null,
        currency,
        billingLabel,
        features: features as Prisma.InputJsonValue,
        ctaLabel,
        ctaHref,
        isHighlighted,
        sortOrder: resolvedSortOrder,
        status,
      },
    });

    revalidatePublicPricingPaths();

    return NextResponse.json(
      { item: toPricingPlanDto(created) },
      { status: 201 }
    );
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return NextResponse.json(
        { error: `A pricing plan with slug "${slug}" already exists.` },
        { status: 409 }
      );
    }
    throw error;
  }
}
