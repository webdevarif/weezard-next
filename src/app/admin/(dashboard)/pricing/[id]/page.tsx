/**
 * @fileoverview `/admin/pricing/[id]` Server Component page.
 * Enforces `requireAdminSession()`, loads the target `PricingPlan` by ID,
 * calls `notFound()` if missing, and renders `PricingEditorForm` in edit mode.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { toPricingPlanDto } from "@/lib/validation/pricing";
import PricingEditorForm from "../components/PricingEditorForm";

export const metadata: Metadata = {
  title: "Edit Pricing Plan",
};

export const dynamic = "force-dynamic";

export default async function AdminEditPricingPlanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminSession(`/admin/pricing/${id}`);

  const row = await prisma.pricingPlan.findUnique({
    where: { id },
  });

  if (!row) {
    notFound();
  }

  return <PricingEditorForm mode="edit" initialPlan={toPricingPlanDto(row)} />;
}
