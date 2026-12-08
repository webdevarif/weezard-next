/**
 * @fileoverview `/admin/leads` Server Component page.
 * Enforces `requireAdminSession("/admin/leads")`, queries initial paginated `Lead` rows
 * ordered by `createdAt desc, id desc` plus `groupBy` status counts, and renders `LeadsInboxClient`.
 */

import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import LeadsInboxClient from "./components/LeadsInboxClient";
import {
  DEFAULT_LEADS_PAGE_SIZE,
  buildLeadCounts,
  toLeadDto,
  type LeadsListResponse,
} from "./components/types";

export const metadata: Metadata = {
  title: "Leads",
};

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  await requireAdminSession("/admin/leads");

  const [total, rows, groupedCounts] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: DEFAULT_LEADS_PAGE_SIZE,
    }),
    prisma.lead.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const counts = buildLeadCounts(groupedCounts);

  const initialData: LeadsListResponse = {
    items: rows.map(toLeadDto),
    total,
    page: 1,
    pageSize: DEFAULT_LEADS_PAGE_SIZE,
    totalPages: total === 0 ? 0 : Math.ceil(total / DEFAULT_LEADS_PAGE_SIZE),
    counts,
  };

  return <LeadsInboxClient initialData={initialData} />;
}
