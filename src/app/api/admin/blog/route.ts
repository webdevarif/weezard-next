/**
 * @fileoverview `GET` and `POST /api/admin/blog` — paginated blog post list and validated post creation.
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
  blogPostCreateSchema,
  blogQuerySchema,
  formatBlogZodError,
} from "@/lib/validation/blog";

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

  const parsed = blogQuerySchema.safeParse(rawParams);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatBlogZodError(parsed.error) },
      { status: 422 }
    );
  }

  const { q, status, category, featured, page, pageSize } = parsed.data;
  const where: Prisma.BlogPostWhereInput = {};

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
      { excerpt: { contains: q, mode: "insensitive" } },
      { category: { contains: q, mode: "insensitive" } },
    ];
  }

  const [total, items, categoryRows] = await Promise.all([
    prisma.blogPost.count({ where }),
    prisma.blogPost.findMany({
      where,
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        category: true,
        tags: true,
        isFeatured: true,
        readTimeMinutes: true,
        status: true,
        seoTitle: true,
        seoDescription: true,
        publishedAt: true,
        coverImageId: true,
        authorId: true,
        createdAt: true,
        updatedAt: true,
        coverImage: {
          select: COVER_IMAGE_SELECT,
        },
        author: {
          select: AUTHOR_SELECT,
        },
      },
      orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.blogPost.findMany({
      select: { category: true },
      distinct: ["category"],
    }),
  ]);

  const categories = categoryRows
    .map((row) => row.category.trim())
    .filter((value) => value.length > 0)
    .sort((a, b) => a.localeCompare(b));

  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);

  return NextResponse.json({
    items,
    categories,
    total,
    page,
    pageSize,
    totalPages,
  });
}

export async function POST(request: NextRequest) {
  let session: Awaited<ReturnType<typeof requireAdminApi>>;
  try {
    session = await requireAdminApi();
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

  const parsed = blogPostCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatBlogZodError(parsed.error) },
      { status: 422 }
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

  if (isReservedBlogSlug(slug)) {
    return NextResponse.json(
      {
        error: `Slug "${slug}" is reserved and cannot be used for a blog post.`,
      },
      { status: 422 }
    );
  }

  if (coverImageId != null) {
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

  const existingBySlug = await prisma.blogPost.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (existingBySlug) {
    return NextResponse.json(
      { error: `A blog post with slug "${slug}" already exists.` },
      { status: 409 }
    );
  }

  const authorRecord = session.user.id
    ? await prisma.adminUser.findUnique({
        where: { id: session.user.id },
        select: { id: true },
      })
    : null;
  const resolvedAuthorId = authorRecord?.id ?? null;

  const resolvedPublishedAt =
    publishedAt ?? (status === "PUBLISHED" ? new Date() : null);

  try {
    const created = await prisma.blogPost.create({
      data: {
        title,
        slug,
        excerpt,
        category,
        tags,
        isFeatured,
        readTimeMinutes,
        status,
        coverImageId: coverImageId ?? null,
        authorId: resolvedAuthorId,
        seoTitle: seoTitle ?? null,
        seoDescription: seoDescription ?? null,
        publishedAt: resolvedPublishedAt,
        content: content as Prisma.InputJsonValue,
      },
      include: {
        coverImage: {
          select: COVER_IMAGE_SELECT,
        },
        author: {
          select: AUTHOR_SELECT,
        },
      },
    });

    revalidatePublicBlogPaths(created.slug);

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return NextResponse.json(
        { error: `A blog post with slug "${slug}" already exists.` },
        { status: 409 }
      );
    }
    if (isPrismaErrorCode(error, "P2003")) {
      return NextResponse.json(
        { error: "Invalid cover image media asset or author reference." },
        { status: 422 }
      );
    }
    throw error;
  }
}
