/**
 * @fileoverview `GET`, `PATCH`, and `DELETE /api/admin/menus/[id]` — inspect,
 * rename/update, or delete a navigation menu (with 409 slot usage guard).
 */

import { NextRequest, NextResponse } from "next/server";
import {
  formatNavigationZodError,
  getMenuAssignedSlots,
  guardAdminApi,
  isPrismaErrorCode,
} from "@/lib/cms/navigation-api-helpers";
import { revalidateSiteChromeLayouts } from "@/lib/cms/navigation-revalidate";
import { prisma } from "@/lib/db/prisma";
import { navigationMenuUpdateSchema } from "@/lib/validation/navigation";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const unauthorized = await guardAdminApi();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;
  const menu = await prisma.navigationMenu.findUnique({
    where: { id },
    include: {
      items: {
        orderBy: [{ parentId: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
      },
    },
  });

  if (!menu) {
    return NextResponse.json({ error: "Menu not found" }, { status: 404 });
  }

  const assignedSlots = await getMenuAssignedSlots(id);
  return NextResponse.json({ menu: { ...menu, assignedSlots } });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const unauthorized = await guardAdminApi();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = navigationMenuUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatNavigationZodError(parsed.error) },
      { status: 422 }
    );
  }

  try {
    const menu = await prisma.navigationMenu.update({
      where: { id },
      data: parsed.data,
    });

    revalidateSiteChromeLayouts();

    return NextResponse.json({ menu });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json({ error: "Menu not found" }, { status: 404 });
    }
    if (isPrismaErrorCode(error, "P2002")) {
      return NextResponse.json(
        { error: `A menu with slug "${parsed.data.slug}" already exists.` },
        { status: 409 }
      );
    }
    throw error;
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const unauthorized = await guardAdminApi();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;

  const existing = await prisma.navigationMenu.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Menu not found" }, { status: 404 });
  }

  const assignedSlots = await getMenuAssignedSlots(id);
  if (assignedSlots.length > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete menu because it is assigned to: ${assignedSlots.join(", ")}. Unassign it first.`,
        assignedSlots,
      },
      { status: 409 }
    );
  }

  try {
    await prisma.navigationMenu.delete({ where: { id } });
    revalidateSiteChromeLayouts();
    return NextResponse.json({ deleted: true });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2003")) {
      return NextResponse.json(
        {
          error: "Cannot delete menu because it is still referenced by site chrome settings.",
        },
        { status: 409 }
      );
    }
    throw error;
  }
}
