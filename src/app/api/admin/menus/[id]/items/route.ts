/**
 * @fileoverview `POST /api/admin/menus/[id]/items` — create a new menu item
 * within a menu, enforcing a maximum depth of 2 levels.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  formatNavigationZodError,
  guardAdminApi,
} from "@/lib/cms/navigation-api-helpers";
import { revalidateSiteChromeLayouts } from "@/lib/cms/navigation-revalidate";
import { prisma } from "@/lib/db/prisma";
import { navigationMenuItemCreateSchema } from "@/lib/validation/navigation";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  const unauthorized = await guardAdminApi();
  if (unauthorized) return unauthorized;

  const { id: menuId } = await context.params;

  const menu = await prisma.navigationMenu.findUnique({
    where: { id: menuId },
    select: { id: true },
  });
  if (!menu) {
    return NextResponse.json({ error: "Menu not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = navigationMenuItemCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatNavigationZodError(parsed.error) },
      { status: 422 }
    );
  }

  const parentId = parsed.data.parentId ?? null;
  if (parentId) {
    const parent = await prisma.navigationMenuItem.findUnique({
      where: { id: parentId },
      select: { id: true, menuId: true, parentId: true },
    });
    if (!parent || parent.menuId !== menuId) {
      return NextResponse.json(
        { error: "Parent item does not exist in this menu." },
        { status: 422 }
      );
    }
    if (parent.parentId !== null) {
      return NextResponse.json(
        { error: "Menu items can only be nested up to 2 levels deep." },
        { status: 422 }
      );
    }
  }

  const maxSort = await prisma.navigationMenuItem.aggregate({
    where: { menuId, parentId },
    _max: { sortOrder: true },
  });

  const item = await prisma.navigationMenuItem.create({
    data: {
      menuId,
      parentId,
      label: parsed.data.label,
      actionType: parsed.data.actionType,
      href: parsed.data.actionType === "LINK" ? (parsed.data.href ?? null) : null,
      openInNewTab: parsed.data.openInNewTab,
      isPublished: parsed.data.isPublished,
      sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
    },
  });

  revalidateSiteChromeLayouts();

  return NextResponse.json({ item }, { status: 201 });
}
