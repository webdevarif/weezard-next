/**
 * @fileoverview `GET`, `PATCH`, and `DELETE /api/admin/pages/[id]` handlers with system slug and template guards.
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
import { formatPageZodError, pageUpdateSchema } from "@/lib/validation/pages";
import { validateTemplateSections } from "@/lib/validation/templates";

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

  const existing = await prisma.page.findUnique({
    where: { id },
    include: {
      template: {
        select: { id: true, key: true, name: true },
      },
    },
  });

  if (!existing) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  return NextResponse.json({
    item: {
      ...existing,
      isSystemPage: isSystemPageSlug(existing.slug),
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
      { error: "templateId cannot be changed after page creation." },
      { status: 422 }
    );
  }

  const parsed = pageUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatPageZodError(parsed.error) },
      { status: 422 }
    );
  }

  const existing = await prisma.page.findUnique({
    where: { id },
    include: {
      template: {
        select: { id: true, key: true, name: true },
      },
    },
  });

  if (!existing) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  const { title, slug, status, sections, seoTitle, seoDescription, ogImageUrl } =
    parsed.data;

  if (slug !== undefined && slug !== existing.slug) {
    if (isSystemPageSlug(existing.slug)) {
      return NextResponse.json(
        { error: "System page slugs cannot be changed." },
        { status: 422 }
      );
    }

    if (isReservedPageSlug(slug)) {
      return NextResponse.json(
        {
          error: `Slug "${slug}" is reserved and cannot be used for a custom page.`,
        },
        { status: 422 }
      );
    }

    const slugConflict = await prisma.page.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (slugConflict && slugConflict.id !== existing.id) {
      return NextResponse.json(
        { error: `A page with slug "${slug}" already exists.` },
        { status: 409 }
      );
    }
  }

  const updateData: Prisma.PageUpdateInput = {};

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
  if (status !== undefined) {
    updateData.status = status;
    if (status === "PUBLISHED" && existing.publishedAt === null) {
      updateData.publishedAt = new Date();
    }
  }
  if (seoTitle !== undefined) {
    updateData.seoTitle = seoTitle;
  }
  if (seoDescription !== undefined) {
    updateData.seoDescription = seoDescription;
  }
  if (ogImageUrl !== undefined) {
    updateData.ogImageUrl = ogImageUrl;
  }

  try {
    const updated = await prisma.page.update({
      where: { id },
      data: updateData,
      include: {
        template: {
          select: { id: true, key: true, name: true },
        },
      },
    });

    revalidatePublicPagePaths(updated.slug);
    if (updated.slug !== existing.slug) {
      revalidatePublicPagePaths(existing.slug);
    }

    return NextResponse.json({
      item: {
        ...updated,
        isSystemPage: isSystemPageSlug(updated.slug),
      },
    });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return NextResponse.json(
        { error: `A page with slug "${slug ?? existing.slug}" already exists.` },
        { status: 409 }
      );
    }
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json({ error: "Page not found." }, { status: 404 });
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

  const existing = await prisma.page.findUnique({
    where: { id },
    select: { id: true, slug: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  if (isSystemPageSlug(existing.slug)) {
    return NextResponse.json(
      { error: "Protected system pages cannot be deleted." },
      { status: 409 }
    );
  }

  try {
    await prisma.page.delete({ where: { id } });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json({ error: "Page not found." }, { status: 404 });
    }
    throw error;
  }

  revalidatePublicPagePaths(existing.slug);

  return NextResponse.json({ deleted: true, id });
}
