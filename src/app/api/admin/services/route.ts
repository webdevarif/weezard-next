/**
 * @fileoverview `GET` and `POST /api/admin/services` — paginated service list and validated custom service creation.
 */

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { revalidatePublicServicePaths } from "@/lib/cms/service-revalidate";
import {
  isReservedServiceSlug,
  isSystemServiceSlug,
} from "@/lib/cms/service-slugs";
import { prisma } from "@/lib/db/prisma";
import {
  formatServiceZodError,
  serviceCreateSchema,
  serviceQuerySchema,
} from "@/lib/validation/services";
import { validateTemplateSections } from "@/lib/validation/templates";

const HERO_IMAGE_SELECT = {
  id: true,
  secureUrl: true,
  altText: true,
  filename: true,
  mimeType: true,
  width: true,
  height: true,
} as const;

const TEMPLATE_REF_SELECT = {
  id: true,
  key: true,
  name: true,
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
    templateKey: request.nextUrl.searchParams.get("templateKey") || undefined,
    page: request.nextUrl.searchParams.get("page") || undefined,
    pageSize: request.nextUrl.searchParams.get("pageSize") || undefined,
  };

  const parsed = serviceQuerySchema.safeParse(rawParams);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatServiceZodError(parsed.error) },
      { status: 422 }
    );
  }

  const { q, status, templateKey, page, pageSize } = parsed.data;
  const where: Prisma.ServiceWhereInput = {};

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
      { shortDescription: { contains: q, mode: "insensitive" } },
    ];
  }

  const [total, rows] = await Promise.all([
    prisma.service.count({ where }),
    prisma.service.findMany({
      where,
      select: {
        id: true,
        slug: true,
        title: true,
        shortDescription: true,
        status: true,
        sortOrder: true,
        seoTitle: true,
        seoDescription: true,
        templateId: true,
        heroImageId: true,
        createdAt: true,
        updatedAt: true,
        template: {
          select: TEMPLATE_REF_SELECT,
        },
        heroImage: {
          select: HERO_IMAGE_SELECT,
        },
      },
      orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const items = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortDescription: row.shortDescription,
    status: row.status,
    sortOrder: row.sortOrder,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    templateId: row.templateId,
    heroImageId: row.heroImageId,
    template: row.template,
    heroImage: row.heroImage,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    isSystemService: isSystemServiceSlug(row.slug),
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

  const parsed = serviceCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatServiceZodError(parsed.error) },
      { status: 422 }
    );
  }

  const {
    title,
    slug,
    shortDescription,
    templateId,
    status,
    sortOrder,
    heroImageId,
    sections,
    seoTitle,
    seoDescription,
  } = parsed.data;

  if (isReservedServiceSlug(slug)) {
    return NextResponse.json(
      {
        error: `Slug "${slug}" is reserved and cannot be used for a custom service.`,
      },
      { status: 422 }
    );
  }

  const template = await prisma.serviceTemplate.findUnique({
    where: { id: templateId },
    select: TEMPLATE_REF_SELECT,
  });

  if (!template) {
    return NextResponse.json(
      { error: "Service template not found." },
      { status: 404 }
    );
  }

  if (heroImageId != null) {
    const heroAsset = await prisma.mediaAsset.findUnique({
      where: { id: heroImageId },
      select: { id: true },
    });
    if (!heroAsset) {
      return NextResponse.json(
        { error: "Selected hero image media asset was not found." },
        { status: 422 }
      );
    }
  }

  const sectionValidation = validateTemplateSections(template.key, sections);
  if (!sectionValidation.success) {
    return NextResponse.json(
      { error: sectionValidation.error },
      { status: 422 }
    );
  }

  const existingBySlug = await prisma.service.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (existingBySlug) {
    return NextResponse.json(
      { error: `A service with slug "${slug}" already exists.` },
      { status: 409 }
    );
  }

  try {
    const created = await prisma.service.create({
      data: {
        title,
        slug,
        shortDescription,
        templateId: template.id,
        status,
        sortOrder,
        heroImageId: heroImageId ?? null,
        sections: sectionValidation.data as Prisma.InputJsonValue,
        seoTitle: seoTitle ?? null,
        seoDescription: seoDescription ?? null,
      },
      include: {
        template: {
          select: TEMPLATE_REF_SELECT,
        },
        heroImage: {
          select: HERO_IMAGE_SELECT,
        },
      },
    });

    revalidatePublicServicePaths(created.slug);

    return NextResponse.json(
      {
        item: {
          ...created,
          isSystemService: isSystemServiceSlug(created.slug),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return NextResponse.json(
        { error: `A service with slug "${slug}" already exists.` },
        { status: 409 }
      );
    }
    if (isPrismaErrorCode(error, "P2003")) {
      return NextResponse.json(
        { error: "Invalid template or hero image media asset reference." },
        { status: 422 }
      );
    }
    throw error;
  }
}
