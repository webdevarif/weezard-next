/**
 * @fileoverview `/admin/portfolio` Server Component page.
 * Enforces `requireAdminSession()`, loads initial paginated `PortfolioItem` records (omitting `caseStudy` JSONB)
 * with `thumbnail`, `_count.gallery`, distinct `categories`, and `allOrderedIds`, and renders `PortfolioListClient`.
 */

import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import {
  DEFAULT_PORTFOLIO_PAGE_SIZE,
  toPortfolioItemSummaryDto,
} from "@/lib/validation/portfolio";
import PortfolioListClient from "./components/PortfolioListClient";
import type { PortfolioListResponse } from "./components/types";

export const metadata: Metadata = {
  title: "Portfolio",
};

export const dynamic = "force-dynamic";

const MEDIA_ASSET_SELECT = {
  id: true,
  secureUrl: true,
  altText: true,
  filename: true,
  mimeType: true,
  width: true,
  height: true,
} as const;

export default async function AdminPortfolioPage() {
  await requireAdminSession("/admin/portfolio");

  const [total, rows, categoryRows, orderedIdRows] = await Promise.all([
    prisma.portfolioItem.count(),
    prisma.portfolioItem.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        clientName: true,
        category: true,
        summary: true,
        challenge: true,
        solution: true,
        projectUrl: true,
        tags: true,
        isFeatured: true,
        sortOrder: true,
        status: true,
        thumbnailId: true,
        createdAt: true,
        updatedAt: true,
        thumbnail: {
          select: MEDIA_ASSET_SELECT,
        },
        _count: {
          select: { gallery: true },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      take: DEFAULT_PORTFOLIO_PAGE_SIZE,
    }),
    prisma.portfolioItem.findMany({
      select: { category: true },
      distinct: ["category"],
    }),
    prisma.portfolioItem.findMany({
      select: { id: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  const categories = Array.from(
    new Set(
      categoryRows
        .map((row) => row.category.trim())
        .filter((value) => value.length > 0)
    )
  ).sort((a, b) => a.localeCompare(b));

  const allOrderedIds = orderedIdRows.map((row) => row.id);

  const initialData: PortfolioListResponse = {
    items: rows.map(toPortfolioItemSummaryDto),
    categories,
    allOrderedIds,
    total,
    page: 1,
    pageSize: DEFAULT_PORTFOLIO_PAGE_SIZE,
    totalPages: total === 0 ? 0 : Math.ceil(total / DEFAULT_PORTFOLIO_PAGE_SIZE),
  };

  return <PortfolioListClient initialData={initialData} />;
}
