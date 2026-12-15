/**
 * @fileoverview `/admin/portfolio/new` Server Component page.
 * Enforces `requireAdminSession()`, loads distinct category suggestions and next `sortOrder`,
 * and renders `PortfolioEditorForm` in create mode.
 */

import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import PortfolioEditorForm from "../components/PortfolioEditorForm";

export const metadata: Metadata = {
  title: "New Portfolio Project",
};

export const dynamic = "force-dynamic";

function isCloudinaryConfigured(): boolean {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey =
    process.env.CLOUDINARY_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  return Boolean(cloudName && apiKey && apiSecret);
}

export default async function AdminNewPortfolioPage() {
  await requireAdminSession("/admin/portfolio/new");

  const [categoryRows, maxSortOrder] = await Promise.all([
    prisma.portfolioItem.findMany({
      select: { category: true },
      distinct: ["category"],
    }),
    prisma.portfolioItem.aggregate({
      _max: { sortOrder: true },
    }),
  ]);

  const categories = Array.from(
    new Set(
      categoryRows
        .map((row) => row.category.trim())
        .filter((value) => value.length > 0)
    )
  ).sort((a, b) => a.localeCompare(b));

  const nextSortOrder = (maxSortOrder._max.sortOrder ?? -1) + 1;

  return (
    <PortfolioEditorForm
      mode="create"
      categories={categories}
      nextSortOrder={nextSortOrder}
      isCloudinaryConfigured={isCloudinaryConfigured()}
    />
  );
}
