/**
 * @fileoverview `GET`, `PATCH`, and `DELETE /api/admin/leads/[id]` handlers.
 */

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { revalidateLeadPaths } from "@/lib/cms/lead-revalidate";
import { prisma } from "@/lib/db/prisma";
import {
  formatLeadZodError,
  leadUpdateSchema,
  toLeadDto,
} from "@/lib/validation/leads";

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

  const existing = await prisma.lead.findUnique({
    where: { id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }

  return NextResponse.json({ item: toLeadDto(existing) });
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

  const parsed = leadUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatLeadZodError(parsed.error) },
      { status: 422 }
    );
  }

  const existing = await prisma.lead.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }

  const { status, notes } = parsed.data;
  const updateData: Prisma.LeadUncheckedUpdateInput = {};

  if (status !== undefined) {
    updateData.status = status;
  }
  if (notes !== undefined) {
    updateData.notes = notes;
  }

  try {
    const updated = await prisma.lead.update({
      where: { id },
      data: updateData,
    });

    revalidateLeadPaths(id);

    return NextResponse.json({ item: toLeadDto(updated) });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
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

  const existing = await prisma.lead.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }

  try {
    await prisma.lead.delete({ where: { id } });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }
    throw error;
  }

  revalidateLeadPaths(id);

  return NextResponse.json({ deleted: true, id });
}
