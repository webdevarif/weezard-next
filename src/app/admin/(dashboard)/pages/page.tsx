/**
 * @fileoverview `/admin/pages` Server Component page.
 * Enforces `requireAdminSession()`, loads initial paginated `Page` records and `PageTemplate` options,
 * and renders `PagesListClient`.
 */

import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth/session";
import { isSystemPageSlug } from "@/lib/cms/page-slugs";
import { prisma } from "@/lib/db/prisma";
import {
  DEFAULT_PAGES_PAGE_SIZE,
  type PageSummaryDto,
  type PageTemplateRefDto,
} from "@/lib/validation/pages";
import PagesListClient from "./components/PagesListClient";
import type { PagesListResponse } from "./components/types";

export const metadata: Metadata = {
  title: "Pages",
};

export const dynamic = "force-dynamic";

export default async function AdminPagesPage() {
  await requireAdminSession("/admin/pages");

  const [total, rows, templateRows] = await Promise.all([
    prisma.page.count(),
    prisma.page.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
        seoTitle: true,
        seoDescription: true,
        ogImageUrl: true,
        publishedAt: true,
        templateId: true,
        createdAt: true,
        updatedAt: true,
        template: {
          select: { id: true, key: true, name: true },
        },
      },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      take: DEFAULT_PAGES_PAGE_SIZE,
    }),
    prisma.pageTemplate.findMany({
      select: { id: true, key: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const items: PageSummaryDto[] = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    status: row.status,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    ogImageUrl: row.ogImageUrl,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    templateId: row.templateId,
    template: row.template,
    isSystemPage: isSystemPageSlug(row.slug),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  const initialData: PagesListResponse = {
    items,
    total,
    page: 1,
    pageSize: DEFAULT_PAGES_PAGE_SIZE,
    totalPages: total === 0 ? 0 : Math.ceil(total / DEFAULT_PAGES_PAGE_SIZE),
  };

  const templates: PageTemplateRefDto[] = templateRows;

  return <PagesListClient initialData={initialData} templates={templates} />;
}
