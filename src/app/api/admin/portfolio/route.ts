/**
 * @fileoverview `GET` and `POST /api/admin/portfolio` — paginated portfolio list and transactional item + gallery creation.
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
  portfolioItemCreateSchema,
  portfolioQuerySchema,
  toPortfolioItemDetailDto,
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
    category: request.nextUrl.searchParams.get("category") || undefined,
    featured: request.nextUrl.searchParams.get("featured") || undefined,
    page: request.nextUrl.searchParams.get("page") || undefined,
    pageSize: request.nextUrl.searchParams.get("pageSize") || undefined,
  };

  const parsed = portfolioQuerySchema.safeParse(rawParams);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatPortfolioZodError(parsed.error) },
      { status: 422 }
    );
  }

  const { q, status, category, featured, page, pageSize } = parsed.data;
  const where: Prisma.PortfolioItemWhereInput = {};

  if (status) {
    where.status = status;
  }

  if (category) {
    where.category = { equals: category, mode: "insensitive" };
  }

  if (featured !== undefined) {
    where.isFeatured = featured;
  }

  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
      { clientName: { contains: q, mode: "insensitive" } },
      { category: { contains: q, mode: "insensitive" } },
      { summary: { contains: q, mode: "insensitive" } },
    ];
  }

  const [total, rows, categoryRows, orderedIdRows] = await Promise.all([
    prisma.portfolioItem.count({ where }),
    prisma.portfolioItem.findMany({
      where,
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
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.portfolioItem.findMany({
      select: { category: true },
      distinct: ["category"],
    }),
    prisma.portfolioItem.findMany({
      select: { id: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  const categories = Array.from(
    new Set(
      categoryRows
        .map((row) => row.category.trim())
        .filter((value) => value.length > 0)
    )
  ).sort((a, b) => a.localeCompare(b));

  const allOrderedIds = orderedIdRows.map((row) => row.id);
  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);

  return NextResponse.json({
    items: rows.map(toPortfolioItemSummaryDto),
    categories,
    allOrderedIds,
    total,
    page,
    pageSize,
    totalPages,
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

  const parsed = portfolioItemCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatPortfolioZodError(parsed.error) },
      { status: 422 }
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

  if (isReservedPortfolioSlug(slug)) {
    return NextResponse.json(
      {
        error: `Slug "${slug}" is reserved and cannot be used for a portfolio item.`,
      },
      { status: 422 }
    );
  }

  const existingBySlug = await prisma.portfolioItem.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (existingBySlug) {
    return NextResponse.json(
      { error: `A portfolio item with slug "${slug}" already exists.` },
      { status: 409 }
    );
  }

  const assetIdsToVerify = new Set<string>();
  if (thumbnailId != null) {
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

  if (thumbnailId != null && !assetMap.has(thumbnailId)) {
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

  let resolvedSortOrder = sortOrder;
  if (resolvedSortOrder === undefined) {
    const maxSortOrder = await prisma.portfolioItem.aggregate({
      _max: { sortOrder: true },
    });
    resolvedSortOrder = (maxSortOrder._max.sortOrder ?? -1) + 1;
  }

  const derivedGallery = gallery
    ? buildDerivedCaseStudyGallery(
        gallery.map((g) => ({
          secureUrl: assetMap.get(g.mediaAssetId)!.secureUrl,
          altText: g.altText,
          caption: g.caption,
        }))
      )
    : [];

  const resolvedCaseStudy =
    caseStudy != null
      ? {
          ...caseStudy,
          gallery: derivedGallery,
        }
      : derivedGallery.length > 0
        ? {
            deliverables: [],
            metrics: [],
            gallery: derivedGallery,
          }
        : null;

  try {
    const created = await prisma.$transaction(async (tx) => {
      const createdItem = await tx.portfolioItem.create({
        data: {
          title,
          slug,
          clientName,
          category,
          summary,
          challenge,
          solution,
          projectUrl: projectUrl ?? null,
          tags,
          isFeatured,
          sortOrder: resolvedSortOrder,
          status,
          thumbnailId: thumbnailId ?? null,
          caseStudy:
            resolvedCaseStudy !== null
              ? (resolvedCaseStudy as unknown as Prisma.InputJsonValue)
              : undefined,
        },
        select: { id: true },
      });

      if (gallery && gallery.length > 0) {
        await tx.portfolioMedia.createMany({
          data: gallery.map((g, index) => ({
            portfolioItemId: createdItem.id,
            mediaAssetId: g.mediaAssetId,
            sortOrder: index,
            altText: g.altText ?? null,
            caption: g.caption ?? null,
          })),
        });
      }

      return tx.portfolioItem.findUniqueOrThrow({
        where: { id: createdItem.id },
        include: PORTFOLIO_DETAIL_INCLUDE,
      });
    });

    revalidatePublicPortfolioPaths(created.slug);

    return NextResponse.json(
      { item: toPortfolioItemDetailDto(created) },
      { status: 201 }
    );
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return NextResponse.json(
        { error: `A portfolio item with slug "${slug}" already exists.` },
        { status: 409 }
      );
    }
    if (isPrismaErrorCode(error, "P2003")) {
      return NextResponse.json(
        { error: "Invalid thumbnail or gallery media asset reference." },
        { status: 422 }
      );
    }
    throw error;
  }
}
