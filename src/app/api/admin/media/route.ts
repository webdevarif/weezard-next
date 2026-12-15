/**
 * @fileoverview `GET /api/admin/media` — paginated, searchable, folder filtered list of `MediaAsset` records.
 */

import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@/generated/prisma/client";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import {
  formatZodError,
  mediaListQuerySchema,
  mergeMediaFolders,
} from "@/lib/validation/media";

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
    page: request.nextUrl.searchParams.get("page") ?? undefined,
    pageSize: request.nextUrl.searchParams.get("pageSize") ?? undefined,
    q: request.nextUrl.searchParams.get("q") ?? undefined,
    folder: request.nextUrl.searchParams.get("folder") ?? undefined,
  };

  const parsed = mediaListQuerySchema.safeParse(rawParams);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 422 }
    );
  }

  const { page, pageSize, q, folder } = parsed.data;
  const where: Prisma.MediaAssetWhereInput = {};
  const andConditions: Prisma.MediaAssetWhereInput[] = [];

  if (folder === "seed") {
    andConditions.push({
      OR: [{ folder: "seed" }, { folder: { startsWith: "seed-assets/" } }],
    });
  } else if (folder) {
    andConditions.push({
      OR: [{ folder }, { folder: { startsWith: `${folder}/` } }],
    });
  }

  if (q) {
    const searchCondition: Prisma.MediaAssetWhereInput = {
      OR: [
        { filename: { contains: q, mode: "insensitive" } },
        { altText: { contains: q, mode: "insensitive" } },
      ],
    };
    if (andConditions.length > 0) {
      andConditions.push(searchCondition);
    } else {
      where.OR = searchCondition.OR;
    }
  }

  if (andConditions.length > 0) {
    where.AND = andConditions;
  }

  const includeFolders =
    request.nextUrl.searchParams.get("includeFolders") === "1";

  const [total, items, distinctFolders] = await Promise.all([
    prisma.mediaAsset.count({ where }),
    prisma.mediaAsset.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    includeFolders
      ? prisma.mediaAsset.findMany({
          distinct: ["folder"],
          select: { folder: true },
        })
      : Promise.resolve(null),
  ]);

  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);

  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
    totalPages,
    ...(distinctFolders
      ? { folders: mergeMediaFolders(distinctFolders.map((row) => row.folder)) }
      : {}),
  });
}
