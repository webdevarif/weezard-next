/**
 * @fileoverview `/admin/pricing/new` Server Component page.
 * Enforces `requireAdminSession()`, computes the next `sortOrder`,
 * and renders `PricingEditorForm` in create mode.
 */

import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import PricingEditorForm from "../components/PricingEditorForm";

export const metadata: Metadata = {
  title: "New Pricing Plan",
};

export const dynamic = "force-dynamic";

export default async function AdminNewPricingPlanPage() {
  await requireAdminSession("/admin/pricing/new");

  const maxSortOrder = await prisma.pricingPlan.aggregate({
    _max: { sortOrder: true },
  });
  const nextSortOrder = (maxSortOrder._max.sortOrder ?? -1) + 1;

  return <PricingEditorForm mode="create" nextSortOrder={nextSortOrder} />;
}
