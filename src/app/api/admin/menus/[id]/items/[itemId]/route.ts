/**
 * @fileoverview `PATCH` and `DELETE /api/admin/menus/[id]/items/[itemId]` —
 * update or delete an individual menu item while enforcing 2-level nesting invariants.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  formatNavigationZodError,
  guardAdminApi,
} from "@/lib/cms/navigation-api-helpers";
import { revalidateSiteChromeLayouts } from "@/lib/cms/navigation-revalidate";
import { prisma } from "@/lib/db/prisma";
import { navigationMenuItemUpdateSchema } from "@/lib/validation/navigation";

type RouteContext = { params: Promise<{ id: string; itemId: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  const unauthorized = await guardAdminApi();
  if (unauthorized) return unauthorized;

  const { id: menuId, itemId } = await context.params;

  const existing = await prisma.navigationMenuItem.findUnique({
    where: { id: itemId },
    include: { _count: { select: { children: true } } },
  });
  if (!existing || existing.menuId !== menuId) {
    return NextResponse.json({ error: "Menu item not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = navigationMenuItemUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatNavigationZodError(parsed.error) },
      { status: 422 }
    );
  }

  const nextActionType = parsed.data.actionType ?? existing.actionType;
  const nextHref =
    parsed.data.href !== undefined ? parsed.data.href : existing.href;

  if (nextActionType === "LINK" && !nextHref) {
    return NextResponse.json(
      { error: "Link URL is required when actionType is LINK" },
      { status: 422 }
    );
  }

  if (parsed.data.parentId !== undefined) {
    const nextParentId = parsed.data.parentId;
    if (nextParentId === itemId) {
      return NextResponse.json(
        { error: "A menu item cannot be its own parent." },
        { status: 422 }
      );
    }
    if (nextParentId !== null) {
      if (existing._count.children > 0) {
        return NextResponse.json(
          {
            error:
              "Cannot move an item that already has sub-items under another parent (max 2 levels).",
          },
          { status: 422 }
        );
      }
      const parent = await prisma.navigationMenuItem.findUnique({
        where: { id: nextParentId },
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
  }

  const item = await prisma.navigationMenuItem.update({
    where: { id: itemId },
    data: {
      ...parsed.data,
      href: nextActionType === "CONSULTATION_MODAL" ? null : nextHref,
    },
  });

  revalidateSiteChromeLayouts();

  return NextResponse.json({ item });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const unauthorized = await guardAdminApi();
  if (unauthorized) return unauthorized;

  const { id: menuId, itemId } = await context.params;

  const existing = await prisma.navigationMenuItem.findUnique({
    where: { id: itemId },
    select: { id: true, menuId: true },
  });
  if (!existing || existing.menuId !== menuId) {
    return NextResponse.json({ error: "Menu item not found" }, { status: 404 });
  }

  await prisma.navigationMenuItem.delete({ where: { id: itemId } });
  revalidateSiteChromeLayouts();

  return NextResponse.json({ deleted: true });
}
