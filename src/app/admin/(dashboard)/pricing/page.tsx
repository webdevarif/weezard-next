/**
 * @fileoverview `/admin/pricing` Server Component page.
 * Enforces `requireAdminSession()`, loads all `PricingPlan` records ordered by
 * `[{ sortOrder: "asc" }, { createdAt: "asc" }]`, and renders `PricingListClient`.
 */

import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { toPricingPlanDto } from "@/lib/validation/pricing";
import PricingListClient from "./components/PricingListClient";
import type { PricingListResponse } from "./components/types";

export const metadata: Metadata = {
  title: "Pricing",
};

export const dynamic = "force-dynamic";

export default async function AdminPricingPage() {
  await requireAdminSession("/admin/pricing");

  const rows = await prisma.pricingPlan.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  const items = rows.map(toPricingPlanDto);
  const initialData: PricingListResponse = {
    items,
    total: items.length,
  };

  return <PricingListClient initialData={initialData} />;
}
