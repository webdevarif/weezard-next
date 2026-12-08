/**
 * @fileoverview `GET` and `POST /api/admin/pages` — paginated page list and validated custom page creation.
 */

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { revalidatePublicPagePaths } from "@/lib/cms/page-revalidate";
import { isReservedPageSlug, isSystemPageSlug } from "@/lib/cms/page-slugs";
import { prisma } from "@/lib/db/prisma";
import {
  formatPageZodError,
  pageCreateSchema,
  pageQuerySchema,
} from "@/lib/validation/pages";
import { validateTemplateSections } from "@/lib/validation/templates";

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
    templateKey: request.nextUrl.searchParams.get("templateKey") || undefined,
    page: request.nextUrl.searchParams.get("page") || undefined,
    pageSize: request.nextUrl.searchParams.get("pageSize") || undefined,
  };

  const parsed = pageQuerySchema.safeParse(rawParams);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatPageZodError(parsed.error) },
      { status: 422 }
    );
  }

  const { q, status, templateKey, page, pageSize } = parsed.data;
  const where: Prisma.PageWhereInput = {};

  if (status) {
    where.status = status;
  }

  if (templateKey) {
    where.template = { key: templateKey };
  }

  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
    ];
  }

  const [total, rows] = await Promise.all([
    prisma.page.count({ where }),
    prisma.page.findMany({
      where,
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
        seoTitle: true,
        seoDescription: true,
        ogImageUrl: true,
        publishedAt: true,
        templateId: true,
        createdAt: true,
        updatedAt: true,
        template: {
          select: { id: true, key: true, name: true },
        },
      },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const items = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    status: row.status,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    ogImageUrl: row.ogImageUrl,
    publishedAt: row.publishedAt,
    templateId: row.templateId,
    template: row.template,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    isSystemPage: isSystemPageSlug(row.slug),
  }));

  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);

  return NextResponse.json({
    items,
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

  const parsed = pageCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatPageZodError(parsed.error) },
      { status: 422 }
    );
  }

  const {
    title,
    slug,
    templateId,
    status,
    sections,
    seoTitle,
    seoDescription,
    ogImageUrl,
  } = parsed.data;

  if (isReservedPageSlug(slug)) {
    return NextResponse.json(
      {
        error: `Slug "${slug}" is reserved and cannot be used for a custom page.`,
      },
      { status: 422 }
    );
  }

  const template = await prisma.pageTemplate.findUnique({
    where: { id: templateId },
    select: { id: true, key: true, name: true },
  });

  if (!template) {
    return NextResponse.json(
      { error: "Page template not found." },
      { status: 404 }
    );
  }

  const sectionValidation = validateTemplateSections(template.key, sections);
  if (!sectionValidation.success) {
    return NextResponse.json(
      { error: sectionValidation.error },
      { status: 422 }
    );
  }

  const existingBySlug = await prisma.page.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (existingBySlug) {
    return NextResponse.json(
      { error: `A page with slug "${slug}" already exists.` },
      { status: 409 }
    );
  }

  try {
    const created = await prisma.page.create({
      data: {
        title,
        slug,
        templateId: template.id,
        status,
        sections: sectionValidation.data as Prisma.InputJsonValue,
        seoTitle: seoTitle ?? null,
        seoDescription: seoDescription ?? null,
        ogImageUrl: ogImageUrl ?? null,
        publishedAt: status === "PUBLISHED" ? new Date() : null,
      },
      include: {
        template: {
          select: { id: true, key: true, name: true },
        },
      },
    });

    revalidatePublicPagePaths(created.slug);

    return NextResponse.json(
      {
        item: {
          ...created,
          isSystemPage: isSystemPageSlug(created.slug),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return NextResponse.json(
        { error: `A page with slug "${slug}" already exists.` },
        { status: 409 }
      );
    }
    throw error;
  }
}
