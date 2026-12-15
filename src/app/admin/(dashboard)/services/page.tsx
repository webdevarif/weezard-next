/**
 * @fileoverview `/admin/services` Server Component page.
 * Enforces `requireAdminSession()`, loads initial paginated `Service` records (omitting `sections` JSONB)
 * and `ServiceTemplate` options, and renders `ServicesListClient`.
 */

import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth/session";
import { isSystemServiceSlug } from "@/lib/cms/service-slugs";
import { prisma } from "@/lib/db/prisma";
import {
  DEFAULT_SERVICES_PAGE_SIZE,
  type ServiceSummaryDto,
  type ServiceTemplateRefDto,
} from "@/lib/validation/services";
import ServicesListClient from "./components/ServicesListClient";
import type { ServicesListResponse } from "./components/types";

export const metadata: Metadata = {
  title: "Services",
};

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  await requireAdminSession("/admin/services");

  const [total, rows, templateRows] = await Promise.all([
    prisma.service.count(),
    prisma.service.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        shortDescription: true,
        status: true,
        sortOrder: true,
        seoTitle: true,
        seoDescription: true,
        templateId: true,
        heroImageId: true,
        createdAt: true,
        updatedAt: true,
        template: {
          select: { id: true, key: true, name: true },
        },
        heroImage: {
          select: {
            id: true,
            secureUrl: true,
            altText: true,
            filename: true,
            mimeType: true,
            width: true,
            height: true,
          },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
      take: DEFAULT_SERVICES_PAGE_SIZE,
    }),
    prisma.serviceTemplate.findMany({
      select: { id: true, key: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const items: ServiceSummaryDto[] = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortDescription: row.shortDescription,
    status: row.status,
    sortOrder: row.sortOrder,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    templateId: row.templateId,
    template: row.template,
    heroImageId: row.heroImageId,
    heroImage: row.heroImage,
    isSystemService: isSystemServiceSlug(row.slug),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  const initialData: ServicesListResponse = {
    items,
    total,
    page: 1,
    pageSize: DEFAULT_SERVICES_PAGE_SIZE,
    totalPages: total === 0 ? 0 : Math.ceil(total / DEFAULT_SERVICES_PAGE_SIZE),
  };

  const templates: ServiceTemplateRefDto[] = templateRows;

  return <ServicesListClient initialData={initialData} templates={templates} />;
}
