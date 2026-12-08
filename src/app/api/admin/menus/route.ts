/**
 * @fileoverview `GET` and `POST /api/admin/menus` — list all navigation menus
 * with item counts and slot usage, or create a new named menu.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  formatNavigationZodError,
  guardAdminApi,
  isPrismaErrorCode,
} from "@/lib/cms/navigation-api-helpers";
import { revalidateSiteChromeLayouts } from "@/lib/cms/navigation-revalidate";
import { prisma } from "@/lib/db/prisma";
import {
  navigationMenuCreateSchema,
  slugifyMenuName,
} from "@/lib/validation/navigation";

export async function GET() {
  const unauthorized = await guardAdminApi();
  if (unauthorized) return unauthorized;

  const [menus, config] = await Promise.all([
    prisma.navigationMenu.findMany({
      orderBy: [{ createdAt: "asc" }],
      include: {
        _count: { select: { items: true } },
      },
    }),
    prisma.siteChromeConfig.findUnique({
      where: { key: "default" },
      select: {
        headerMenuId: true,
        footerCol1MenuId: true,
        footerCol2MenuId: true,
        footerLegalMenuId: true,
      },
    }),
  ]);

  const enriched = menus.map((menu) => {
    const assignedSlots: string[] = [];
    if (config?.headerMenuId === menu.id) assignedSlots.push("Header Menu");
    if (config?.footerCol1MenuId === menu.id) assignedSlots.push("Footer Column 1");
    if (config?.footerCol2MenuId === menu.id) assignedSlots.push("Footer Column 2");
    if (config?.footerLegalMenuId === menu.id) assignedSlots.push("Footer Legal Links");

    return {
      id: menu.id,
      name: menu.name,
      slug: menu.slug,
      description: menu.description,
      itemCount: menu._count.items,
      assignedSlots,
      createdAt: menu.createdAt,
      updatedAt: menu.updatedAt,
    };
  });

  return NextResponse.json({ menus: enriched });
}

export async function POST(request: NextRequest) {
  const unauthorized = await guardAdminApi();
  if (unauthorized) return unauthorized;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = navigationMenuCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatNavigationZodError(parsed.error) },
      { status: 422 }
    );
  }

  const slug = parsed.data.slug || slugifyMenuName(parsed.data.name);
  if (!slug) {
    return NextResponse.json(
      { error: "Unable to derive a valid slug from menu name" },
      { status: 422 }
    );
  }

  try {
    const menu = await prisma.navigationMenu.create({
      data: {
        name: parsed.data.name,
        slug,
        description: parsed.data.description ?? null,
      },
    });

    revalidateSiteChromeLayouts();

    return NextResponse.json({ menu }, { status: 201 });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return NextResponse.json(
        { error: `A menu with slug "${slug}" already exists.` },
        { status: 409 }
      );
    }
    throw error;
  }
}
