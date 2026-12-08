/**
 * @fileoverview `/admin/services/[id]` Server Component page.
 * Enforces `requireAdminSession()`, loads the target `Service` with its `ServiceTemplate` and `heroImage`,
 * and renders `ServiceBuilderForm` in edit mode.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminSession } from "@/lib/auth/session";
import { isSystemServiceSlug } from "@/lib/cms/service-slugs";
import { prisma } from "@/lib/db/prisma";
import type {
  ServiceDetailDto,
  ServiceTemplateDto,
} from "@/lib/validation/services";
import ServiceBuilderForm from "../components/ServiceBuilderForm";

export const metadata: Metadata = {
  title: "Edit Service",
};

export const dynamic = "force-dynamic";

function checkCloudinaryConfigured(): boolean {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey =
    process.env.CLOUDINARY_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  return Boolean(cloudName && apiKey && apiSecret);
}

export default async function AdminEditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminSession(`/admin/services/${id}`);

  const row = await prisma.service.findUnique({
    where: { id },
    include: {
      template: true,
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
  });

  if (!row) {
    notFound();
  }

  const templateDto: ServiceTemplateDto = {
    id: row.template.id,
    key: row.template.key,
    name: row.template.name,
    description: row.template.description,
    fieldSchema: (row.template.fieldSchema ?? {}) as Record<string, unknown>,
    defaultSections: (row.template.defaultSections ?? {}) as Record<string, unknown>,
    createdAt: row.template.createdAt.toISOString(),
    updatedAt: row.template.updatedAt.toISOString(),
  };

  const serviceDto: ServiceDetailDto = {
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortDescription: row.shortDescription,
    status: row.status,
    sortOrder: row.sortOrder,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    templateId: row.templateId,
    template: {
      id: row.template.id,
      key: row.template.key,
      name: row.template.name,
    },
    heroImageId: row.heroImageId,
    heroImage: row.heroImage,
    isSystemService: isSystemServiceSlug(row.slug),
    sections: (row.sections ?? {}) as Record<string, unknown>,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };

  return (
    <ServiceBuilderForm
      mode="edit"
      templates={[templateDto]}
      initialService={serviceDto}
      isCloudinaryConfigured={checkCloudinaryConfigured()}
    />
  );
}
