/**
 * @fileoverview `PATCH /api/admin/menus/[id]/items/reorder` — transactionally
 * updates `sortOrder` for sibling items within a menu (top-level or under one parent).
 */

import { NextRequest, NextResponse } from "next/server";
import {
  formatNavigationZodError,
  guardAdminApi,
} from "@/lib/cms/navigation-api-helpers";
import { revalidateSiteChromeLayouts } from "@/lib/cms/navigation-revalidate";
import { prisma } from "@/lib/db/prisma";
import { navigationMenuItemsReorderSchema } from "@/lib/validation/navigation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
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

  const parsed = navigationMenuItemsReorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatNavigationZodError(parsed.error) },
      { status: 422 }
    );
  }

  const { parentId, orderedIds } = parsed.data;
  const siblings = await prisma.navigationMenuItem.findMany({
    where: { menuId, parentId: parentId ?? null },
    select: { id: true },
  });

  const siblingIdSet = new Set(siblings.map((s) => s.id));
  const uniqueOrdered = Array.from(new Set(orderedIds));
  if (
    uniqueOrdered.length !== orderedIds.length ||
    !uniqueOrdered.every((id) => siblingIdSet.has(id))
  ) {
    return NextResponse.json(
      {
        error:
          "orderedIds must contain unique item IDs belonging to the specified menu level.",
      },
      { status: 422 }
    );
  }

  await prisma.$transaction(
    uniqueOrdered.map((itemId, index) =>
      prisma.navigationMenuItem.update({
        where: { id: itemId },
        data: { sortOrder: index },
      })
    )
  );

  const items = await prisma.navigationMenuItem.findMany({
    where: { menuId },
    orderBy: [{ parentId: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
  });

  revalidateSiteChromeLayouts();

  return NextResponse.json({ items });
}
