/**
 * @fileoverview `GET`, `PATCH`, and `DELETE /api/admin/blog/[id]` handlers with reserved slug, MediaAsset, and publish timestamp guards.
 */

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { revalidatePublicBlogPaths } from "@/lib/cms/blog-revalidate";
import { isReservedBlogSlug } from "@/lib/cms/blog-slugs";
import { prisma } from "@/lib/db/prisma";
import {
  blogPostUpdateSchema,
  formatBlogZodError,
} from "@/lib/validation/blog";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const COVER_IMAGE_SELECT = {
  id: true,
  secureUrl: true,
  altText: true,
  filename: true,
  mimeType: true,
  width: true,
  height: true,
} as const;

const AUTHOR_SELECT = {
  id: true,
  name: true,
  email: true,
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

  const existing = await prisma.blogPost.findUnique({
    where: { id },
    include: {
      coverImage: {
        select: COVER_IMAGE_SELECT,
      },
      author: {
        select: AUTHOR_SELECT,
      },
    },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Blog post not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ item: existing });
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

  const parsed = blogPostUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatBlogZodError(parsed.error) },
      { status: 422 }
    );
  }

  const existing = await prisma.blogPost.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
      publishedAt: true,
    },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Blog post not found." },
      { status: 404 }
    );
  }

  const {
    title,
    slug,
    excerpt,
    category,
    tags,
    isFeatured,
    readTimeMinutes,
    status,
    coverImageId,
    seoTitle,
    seoDescription,
    publishedAt,
    content,
  } = parsed.data;

  if (slug !== undefined && slug !== existing.slug) {
    if (isReservedBlogSlug(slug)) {
      return NextResponse.json(
        {
          error: `Slug "${slug}" is reserved and cannot be used for a blog post.`,
        },
        { status: 422 }
      );
    }

    const slugConflict = await prisma.blogPost.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (slugConflict && slugConflict.id !== existing.id) {
      return NextResponse.json(
        { error: `A blog post with slug "${slug}" already exists.` },
        { status: 409 }
      );
    }
  }

  if (coverImageId !== undefined && coverImageId !== null) {
    const coverAsset = await prisma.mediaAsset.findUnique({
      where: { id: coverImageId },
      select: { id: true },
    });
    if (!coverAsset) {
      return NextResponse.json(
        { error: "Selected cover image media asset was not found." },
        { status: 422 }
      );
    }
  }

  const updateData: Prisma.BlogPostUncheckedUpdateInput = {};

  if (title !== undefined) {
    updateData.title = title;
  }
  if (slug !== undefined) {
    updateData.slug = slug;
  }
  if (excerpt !== undefined) {
    updateData.excerpt = excerpt;
  }
  if (category !== undefined) {
    updateData.category = category;
  }
  if (tags !== undefined) {
    updateData.tags = tags;
  }
  if (isFeatured !== undefined) {
    updateData.isFeatured = isFeatured;
  }
  if (readTimeMinutes !== undefined) {
    updateData.readTimeMinutes = readTimeMinutes;
  }
  if (status !== undefined) {
    updateData.status = status;
  }
  if (coverImageId !== undefined) {
    updateData.coverImageId = coverImageId;
  }
  if (seoTitle !== undefined) {
    updateData.seoTitle = seoTitle;
  }
  if (seoDescription !== undefined) {
    updateData.seoDescription = seoDescription;
  }
  if (content !== undefined) {
    updateData.content = content as Prisma.InputJsonValue;
  }

  if (publishedAt !== undefined) {
    updateData.publishedAt = publishedAt;
  } else if (status === "PUBLISHED" && existing.publishedAt === null) {
    updateData.publishedAt = new Date();
  }

  try {
    const updated = await prisma.blogPost.update({
      where: { id },
      data: updateData,
      include: {
        coverImage: {
          select: COVER_IMAGE_SELECT,
        },
        author: {
          select: AUTHOR_SELECT,
        },
      },
    });

    revalidatePublicBlogPaths(updated.slug);
    if (updated.slug !== existing.slug) {
      revalidatePublicBlogPaths(existing.slug);
    }

    return NextResponse.json({ item: updated });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return NextResponse.json(
        {
          error: `A blog post with slug "${slug ?? existing.slug}" already exists.`,
        },
        { status: 409 }
      );
    }
    if (isPrismaErrorCode(error, "P2003")) {
      return NextResponse.json(
        { error: "Invalid cover image media asset reference." },
        { status: 422 }
      );
    }
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json(
        { error: "Blog post not found." },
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

  const existing = await prisma.blogPost.findUnique({
    where: { id },
    select: { id: true, slug: true },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Blog post not found." },
      { status: 404 }
    );
  }

  try {
    await prisma.blogPost.delete({ where: { id } });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json(
        { error: "Blog post not found." },
        { status: 404 }
      );
    }
    throw error;
  }

  revalidatePublicBlogPaths(existing.slug);

  return NextResponse.json({ deleted: true, id });
}
