/**
 * @fileoverview `GET`, `PATCH`, and `DELETE /api/admin/portfolio/[id]` handlers with reserved slug, MediaAsset, and transactional gallery sync.
 */

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { revalidatePublicPortfolioPaths } from "@/lib/cms/portfolio-revalidate";
import { isReservedPortfolioSlug } from "@/lib/cms/portfolio-slugs";
import { prisma } from "@/lib/db/prisma";
import {
  buildDerivedCaseStudyGallery,
  formatPortfolioZodError,
  normalizeStoredCaseStudy,
  portfolioItemUpdateSchema,
  toPortfolioItemDetailDto,
} from "@/lib/validation/portfolio";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const MEDIA_ASSET_SELECT = {
  id: true,
  secureUrl: true,
  altText: true,
  filename: true,
  mimeType: true,
  width: true,
  height: true,
} as const;

const PORTFOLIO_DETAIL_INCLUDE = {
  thumbnail: {
    select: MEDIA_ASSET_SELECT,
  },
  gallery: {
    orderBy: { sortOrder: "asc" as const },
    include: {
      mediaAsset: {
        select: MEDIA_ASSET_SELECT,
      },
    },
  },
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

  const existing = await prisma.portfolioItem.findUnique({
    where: { id },
    include: PORTFOLIO_DETAIL_INCLUDE,
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Portfolio item not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ item: toPortfolioItemDetailDto(existing) });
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

  const parsed = portfolioItemUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatPortfolioZodError(parsed.error) },
      { status: 422 }
    );
  }

  const existing = await prisma.portfolioItem.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
      caseStudy: true,
    },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Portfolio item not found." },
      { status: 404 }
    );
  }

  const {
    title,
    slug,
    clientName,
    category,
    summary,
    challenge,
    solution,
    projectUrl,
    tags,
    isFeatured,
    sortOrder,
    status,
    thumbnailId,
    caseStudy,
    gallery,
  } = parsed.data;

  if (slug !== undefined) {
    if (isReservedPortfolioSlug(slug)) {
      return NextResponse.json(
        {
          error: `Slug "${slug}" is reserved and cannot be used for a portfolio item.`,
        },
        { status: 422 }
      );
    }

    if (slug !== existing.slug) {
      const slugConflict = await prisma.portfolioItem.findUnique({
        where: { slug },
        select: { id: true },
      });
      if (slugConflict && slugConflict.id !== existing.id) {
        return NextResponse.json(
          { error: `A portfolio item with slug "${slug}" already exists.` },
          { status: 409 }
        );
      }
    }
  }

  const assetIdsToVerify = new Set<string>();
  if (thumbnailId !== undefined && thumbnailId !== null) {
    assetIdsToVerify.add(thumbnailId);
  }
  for (const item of gallery ?? []) {
    assetIdsToVerify.add(item.mediaAssetId);
  }

  const assetMap = new Map<string, { id: string; secureUrl: string }>();
  if (assetIdsToVerify.size > 0) {
    const foundAssets = await prisma.mediaAsset.findMany({
      where: { id: { in: Array.from(assetIdsToVerify) } },
      select: { id: true, secureUrl: true },
    });
    for (const asset of foundAssets) {
      assetMap.set(asset.id, asset);
    }
  }

  if (
    thumbnailId !== undefined &&
    thumbnailId !== null &&
    !assetMap.has(thumbnailId)
  ) {
    return NextResponse.json(
      { error: "Selected thumbnail media asset was not found." },
      { status: 422 }
    );
  }

  if (gallery && gallery.some((g) => !assetMap.has(g.mediaAssetId))) {
    return NextResponse.json(
      { error: "One or more selected gallery media assets were not found." },
      { status: 422 }
    );
  }

  const updateData: Prisma.PortfolioItemUncheckedUpdateInput = {};

  if (title !== undefined) {
    updateData.title = title;
  }
  if (slug !== undefined) {
    updateData.slug = slug;
  }
  if (clientName !== undefined) {
    updateData.clientName = clientName;
  }
  if (category !== undefined) {
    updateData.category = category;
  }
  if (summary !== undefined) {
    updateData.summary = summary;
  }
  if (challenge !== undefined) {
    updateData.challenge = challenge;
  }
  if (solution !== undefined) {
    updateData.solution = solution;
  }
  if (projectUrl !== undefined) {
    updateData.projectUrl = projectUrl;
  }
  if (tags !== undefined) {
    updateData.tags = tags;
  }
  if (isFeatured !== undefined) {
    updateData.isFeatured = isFeatured;
  }
  if (sortOrder !== undefined) {
    updateData.sortOrder = sortOrder;
  }
  if (status !== undefined) {
    updateData.status = status;
  }
  if (thumbnailId !== undefined) {
    updateData.thumbnailId = thumbnailId;
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      if (gallery !== undefined) {
        await tx.portfolioMedia.deleteMany({
          where: { portfolioItemId: id },
        });

        if (gallery.length > 0) {
          await tx.portfolioMedia.createMany({
            data: gallery.map((g, index) => ({
              portfolioItemId: id,
              mediaAssetId: g.mediaAssetId,
              sortOrder: index,
              altText: g.altText ?? null,
              caption: g.caption ?? null,
            })),
          });
        }

        const derivedGallery = buildDerivedCaseStudyGallery(
          gallery.map((g) => ({
            secureUrl: assetMap.get(g.mediaAssetId)!.secureUrl,
            altText: g.altText,
            caption: g.caption,
          }))
        );

        const nextCaseStudy =
          caseStudy !== undefined
            ? caseStudy !== null
              ? { ...caseStudy, gallery: derivedGallery }
              : derivedGallery.length > 0
                ? { deliverables: [], metrics: [], gallery: derivedGallery }
                : null
            : normalizeStoredCaseStudy(existing.caseStudy, derivedGallery);

        updateData.caseStudy =
          nextCaseStudy === null
            ? Prisma.DbNull
            : (nextCaseStudy as unknown as Prisma.InputJsonValue);
      } else if (caseStudy !== undefined) {
        const existingMedia = await tx.portfolioMedia.findMany({
          where: { portfolioItemId: id },
          orderBy: { sortOrder: "asc" },
          include: {
            mediaAsset: {
              select: { secureUrl: true },
            },
          },
        });

        const derivedGallery = buildDerivedCaseStudyGallery(
          existingMedia.map((m) => ({
            secureUrl: m.mediaAsset.secureUrl,
            altText: m.altText,
            caption: m.caption,
          }))
        );

        const nextCaseStudy =
          caseStudy !== null
            ? { ...caseStudy, gallery: derivedGallery }
            : derivedGallery.length > 0
              ? { deliverables: [], metrics: [], gallery: derivedGallery }
              : null;

        updateData.caseStudy =
          nextCaseStudy === null
            ? Prisma.DbNull
            : (nextCaseStudy as unknown as Prisma.InputJsonValue);
      }

      return tx.portfolioItem.update({
        where: { id },
        data: updateData,
        include: PORTFOLIO_DETAIL_INCLUDE,
      });
    });

    revalidatePublicPortfolioPaths(updated.slug);
    if (updated.slug !== existing.slug) {
      revalidatePublicPortfolioPaths(existing.slug);
    }

    return NextResponse.json({ item: toPortfolioItemDetailDto(updated) });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return NextResponse.json(
        {
          error: `A portfolio item with slug "${slug ?? existing.slug}" already exists.`,
        },
        { status: 409 }
      );
    }
    if (isPrismaErrorCode(error, "P2003")) {
      return NextResponse.json(
        { error: "Invalid thumbnail or gallery media asset reference." },
        { status: 422 }
      );
    }
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json(
        { error: "Portfolio item not found." },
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

  const existing = await prisma.portfolioItem.findUnique({
    where: { id },
    select: { id: true, slug: true },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Portfolio item not found." },
      { status: 404 }
    );
  }

  try {
    await prisma.portfolioItem.delete({ where: { id } });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json(
        { error: "Portfolio item not found." },
        { status: 404 }
      );
    }
    throw error;
  }

  revalidatePublicPortfolioPaths(existing.slug);

  return NextResponse.json({ deleted: true, id });
}
