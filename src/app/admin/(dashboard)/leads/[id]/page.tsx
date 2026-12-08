/**
 * @fileoverview `/admin/leads/[id]` Server Component page.
 * Enforces `requireAdminSession(...)`, loads the target `Lead` row,
 * calls `notFound()` if missing, and renders `LeadDetailClient`.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import LeadDetailClient from "../components/LeadDetailClient";
import { toLeadDto } from "../components/types";

export const metadata: Metadata = {
  title: "Lead Details",
};

export const dynamic = "force-dynamic";

export default async function AdminLeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminSession(`/admin/leads/${id}`);

  const row = await prisma.lead.findUnique({
    where: { id },
  });

  if (!row) {
    notFound();
  }

  return <LeadDetailClient initialLead={toLeadDto(row)} />;
}
