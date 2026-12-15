/**
 * @fileoverview `GET /api/admin/leads` — paginated, searchable, filterable admin leads inbox API.
 */

import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import {
  AdminUnauthorizedError,
  requireAdminApi,
  unauthorizedAdminResponse,
} from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import {
  type LeadCountsDto,
  formatLeadZodError,
  leadQuerySchema,
  toLeadDto,
} from "@/lib/validation/leads";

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
    source: request.nextUrl.searchParams.get("source") || undefined,
    page: request.nextUrl.searchParams.get("page") || undefined,
    pageSize: request.nextUrl.searchParams.get("pageSize") || undefined,
  };

  const parsed = leadQuerySchema.safeParse(rawParams);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatLeadZodError(parsed.error) },
      { status: 422 }
    );
  }

  const { q, status, source, page, pageSize } = parsed.data;
  const where: Prisma.LeadWhereInput = {};

  if (status) {
    where.status = status;
  }

  if (source) {
    where.source = source;
  }

  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { company: { contains: q, mode: "insensitive" } },
      { serviceInterest: { contains: q, mode: "insensitive" } },
      { message: { contains: q, mode: "insensitive" } },
    ];
  }

  const [total, rows, statusGroups] = await Promise.all([
    prisma.lead.count({ where }),
    prisma.lead.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.lead.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const counts: LeadCountsDto = {
    all: 0,
    NEW: 0,
    CONTACTED: 0,
    QUALIFIED: 0,
    ARCHIVED: 0,
  };

  for (const group of statusGroups) {
    const count = group._count._all;
    counts[group.status] = count;
    counts.all += count;
  }

  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);

  return NextResponse.json({
    items: rows.map(toLeadDto),
    total,
    page,
    pageSize,
    totalPages,
    counts,
  });
}
