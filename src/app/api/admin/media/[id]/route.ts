/**
 * @fileoverview `PATCH` and `DELETE /api/admin/media/[id]` handlers.
 * `PATCH` updates `altText` and `folder` in PostgreSQL only (`publicId` immutable).
 * `DELETE` checks 4 referencing tables (`409` if in use), deletes the DB row first,
 * and destroys the Cloudinary asset (skipping `/seed-assets/...` records).
 */

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import {
  destroyCloudinaryAsset,
  getConfiguredCloudinary,
} from "@/lib/media/cloudinary";
import {
  MediaConflictError,
  MediaError,
  MediaNotFoundError,
  mediaErrorResponse,
} from "@/lib/media/errors";
import {
  countMediaAssetReferences,
  isMediaAssetInUse,
} from "@/lib/media/references";
import { formatZodError, mediaUpdateSchema } from "@/lib/validation/media";

type RouteContext = {
  params: Promise<{ id: string }>;
};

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

  const parsed = mediaUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 422 }
    );
  }

  const existing = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!existing) {
    return mediaErrorResponse(new MediaNotFoundError());
  }

  const updateData: Prisma.MediaAssetUpdateInput = {};
  if (parsed.data.altText !== undefined) {
    updateData.altText = parsed.data.altText;
  }
  if (parsed.data.folder !== undefined) {
    updateData.folder = parsed.data.folder;
  }

  const item = await prisma.mediaAsset.update({
    where: { id },
    data: updateData,
  });

  return NextResponse.json({ item });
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

  try {
    const existing = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!existing) {
      throw new MediaNotFoundError();
    }

    const isSeedAsset =
      existing.secureUrl.startsWith("/seed-assets/") ||
      existing.url.startsWith("/seed-assets/");

    if (!isSeedAsset) {
      getConfiguredCloudinary();
    }

    const usedIn = await countMediaAssetReferences(id);
    if (isMediaAssetInUse(usedIn)) {
      throw new MediaConflictError(usedIn);
    }

    try {
      await prisma.mediaAsset.delete({ where: { id } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2003") {
          const latestUsage = await countMediaAssetReferences(id);
          throw new MediaConflictError(latestUsage);
        }
        if (error.code === "P2025") {
          throw new MediaNotFoundError();
        }
      }
      throw error;
    }

    if (!isSeedAsset) {
      await destroyCloudinaryAsset(existing.publicId);
    }

    return NextResponse.json({ deletedId: id });
  } catch (error) {
    if (error instanceof MediaError) {
      return mediaErrorResponse(error);
    }
    console.error("[api/admin/media/[id]] Unexpected delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete media asset." },
      { status: 500 }
    );
  }
}
