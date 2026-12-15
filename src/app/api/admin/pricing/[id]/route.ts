/**
 * @fileoverview `GET`, `PATCH`, and `DELETE /api/admin/pricing/[id]` handlers with reserved slug and duplicate guards.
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
  pricingPlanUpdateSchema,
  toPricingPlanDto,
} from "@/lib/validation/pricing";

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

  const existing = await prisma.pricingPlan.findUnique({
    where: { id },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Pricing plan not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ item: toPricingPlanDto(existing) });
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

  const parsed = pricingPlanUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatPricingZodError(parsed.error) },
      { status: 422 }
    );
  }

  const existing = await prisma.pricingPlan.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
    },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Pricing plan not found." },
      { status: 404 }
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

  if (slug !== undefined) {
    if (isReservedPricingSlug(slug)) {
      return NextResponse.json(
        {
          error: `Slug "${slug}" is reserved and cannot be used for a pricing plan.`,
        },
        { status: 422 }
      );
    }

    if (slug !== existing.slug) {
      const slugConflict = await prisma.pricingPlan.findUnique({
        where: { slug },
        select: { id: true },
      });
      if (slugConflict && slugConflict.id !== existing.id) {
        return NextResponse.json(
          { error: `A pricing plan with slug "${slug}" already exists.` },
          { status: 409 }
        );
      }
    }
  }

  const updateData: Prisma.PricingPlanUncheckedUpdateInput = {};

  if (name !== undefined) {
    updateData.name = name;
  }
  if (slug !== undefined) {
    updateData.slug = slug;
  }
  if (badge !== undefined) {
    updateData.badge = badge;
  }
  if (description !== undefined) {
    updateData.description = description;
  }
  if (monthlyCents !== undefined) {
    updateData.monthlyCents = monthlyCents;
  }
  if (yearlyCents !== undefined) {
    updateData.yearlyCents = yearlyCents;
  }
  if (isStartingPrice !== undefined) {
    updateData.isStartingPrice = isStartingPrice;
  }
  if (priceDisplay !== undefined) {
    updateData.priceDisplay = priceDisplay;
  }
  if (currency !== undefined) {
    updateData.currency = currency;
  }
  if (billingLabel !== undefined) {
    updateData.billingLabel = billingLabel;
  }
  if (features !== undefined) {
    updateData.features = features as Prisma.InputJsonValue;
  }
  if (ctaLabel !== undefined) {
    updateData.ctaLabel = ctaLabel;
  }
  if (ctaHref !== undefined) {
    updateData.ctaHref = ctaHref;
  }
  if (isHighlighted !== undefined) {
    updateData.isHighlighted = isHighlighted;
  }
  if (sortOrder !== undefined) {
    updateData.sortOrder = sortOrder;
  }
  if (status !== undefined) {
    updateData.status = status;
  }

  try {
    const updated = await prisma.pricingPlan.update({
      where: { id },
      data: updateData,
    });

    revalidatePublicPricingPaths();

    return NextResponse.json({ item: toPricingPlanDto(updated) });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return NextResponse.json(
        {
          error: `A pricing plan with slug "${slug ?? existing.slug}" already exists.`,
        },
        { status: 409 }
      );
    }
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json(
        { error: "Pricing plan not found." },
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

  const existing = await prisma.pricingPlan.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Pricing plan not found." },
      { status: 404 }
    );
  }

  try {
    await prisma.pricingPlan.delete({ where: { id } });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json(
        { error: "Pricing plan not found." },
        { status: 404 }
      );
    }
    throw error;
  }

  revalidatePublicPricingPaths();

  return NextResponse.json({ deleted: true, id });
}
