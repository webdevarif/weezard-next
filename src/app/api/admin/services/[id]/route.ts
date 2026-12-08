/**
 * @fileoverview `GET`, `PATCH`, and `DELETE /api/admin/services/[id]` handlers with system slug, MediaAsset, and template guards.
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
  serviceUpdateSchema,
} from "@/lib/validation/services";
import { validateTemplateSections } from "@/lib/validation/templates";

type RouteContext = {
  params: Promise<{ id: string }>;
};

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

  const existing = await prisma.service.findUnique({
    where: { id },
    include: {
      template: {
        select: TEMPLATE_REF_SELECT,
      },
      heroImage: {
        select: HERO_IMAGE_SELECT,
      },
    },
  });

  if (!existing) {
    return NextResponse.json({ error: "Service not found." }, { status: 404 });
  }

  return NextResponse.json({
    item: {
      ...existing,
      isSystemService: isSystemServiceSlug(existing.slug),
    },
  });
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

  if (typeof body === "object" && body !== null && "templateId" in body) {
    return NextResponse.json(
      { error: "templateId cannot be changed after service creation." },
      { status: 422 }
    );
  }

  const parsed = serviceUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatServiceZodError(parsed.error) },
      { status: 422 }
    );
  }

  const existing = await prisma.service.findUnique({
    where: { id },
    include: {
      template: {
        select: TEMPLATE_REF_SELECT,
      },
    },
  });

  if (!existing) {
    return NextResponse.json({ error: "Service not found." }, { status: 404 });
  }

  const {
    title,
    slug,
    shortDescription,
    status,
    sortOrder,
    heroImageId,
    sections,
    seoTitle,
    seoDescription,
  } = parsed.data;

  if (slug !== undefined && slug !== existing.slug) {
    if (isSystemServiceSlug(existing.slug)) {
      return NextResponse.json(
        { error: "System service slugs cannot be changed." },
        { status: 422 }
      );
    }

    if (isReservedServiceSlug(slug)) {
      return NextResponse.json(
        {
          error: `Slug "${slug}" is reserved and cannot be used for a custom service.`,
        },
        { status: 422 }
      );
    }

    const slugConflict = await prisma.service.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (slugConflict && slugConflict.id !== existing.id) {
      return NextResponse.json(
        { error: `A service with slug "${slug}" already exists.` },
        { status: 409 }
      );
    }
  }

  if (heroImageId !== undefined && heroImageId !== null) {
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

  const updateData: Prisma.ServiceUncheckedUpdateInput = {};

  if (sections !== undefined) {
    const sectionValidation = validateTemplateSections(
      existing.template.key,
      sections
    );
    if (!sectionValidation.success) {
      return NextResponse.json(
        { error: sectionValidation.error },
        { status: 422 }
      );
    }
    updateData.sections = sectionValidation.data as Prisma.InputJsonValue;
  }

  if (title !== undefined) {
    updateData.title = title;
  }
  if (slug !== undefined) {
    updateData.slug = slug;
  }
  if (shortDescription !== undefined) {
    updateData.shortDescription = shortDescription;
  }
  if (status !== undefined) {
    updateData.status = status;
  }
  if (sortOrder !== undefined) {
    updateData.sortOrder = sortOrder;
  }
  if (heroImageId !== undefined) {
    updateData.heroImageId = heroImageId;
  }
  if (seoTitle !== undefined) {
    updateData.seoTitle = seoTitle;
  }
  if (seoDescription !== undefined) {
    updateData.seoDescription = seoDescription;
  }

  try {
    const updated = await prisma.service.update({
      where: { id },
      data: updateData,
      include: {
        template: {
          select: TEMPLATE_REF_SELECT,
        },
        heroImage: {
          select: HERO_IMAGE_SELECT,
        },
      },
    });

    revalidatePublicServicePaths(updated.slug);
    if (updated.slug !== existing.slug) {
      revalidatePublicServicePaths(existing.slug);
    }

    return NextResponse.json({
      item: {
        ...updated,
        isSystemService: isSystemServiceSlug(updated.slug),
      },
    });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return NextResponse.json(
        {
          error: `A service with slug "${slug ?? existing.slug}" already exists.`,
        },
        { status: 409 }
      );
    }
    if (isPrismaErrorCode(error, "P2003")) {
      return NextResponse.json(
        { error: "Invalid hero image media asset reference." },
        { status: 422 }
      );
    }
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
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

  const existing = await prisma.service.findUnique({
    where: { id },
    select: { id: true, slug: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Service not found." }, { status: 404 });
  }

  if (isSystemServiceSlug(existing.slug)) {
    return NextResponse.json(
      { error: "Protected system services cannot be deleted." },
      { status: 409 }
    );
  }

  try {
    await prisma.service.delete({ where: { id } });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }
    throw error;
  }

  revalidatePublicServicePaths(existing.slug);

  return NextResponse.json({ deleted: true, id });
}
