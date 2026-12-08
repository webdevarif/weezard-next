/**
 * @fileoverview `/admin/pages/[id]` Server Component page.
 * Enforces `requireAdminSession()`, loads the target `Page` with its `PageTemplate`, and renders `PageBuilderForm` in edit mode.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminSession } from "@/lib/auth/session";
import { isSystemPageSlug } from "@/lib/cms/page-slugs";
import { prisma } from "@/lib/db/prisma";
import type { PageDetailDto, PageTemplateDto } from "@/lib/validation/pages";
import PageBuilderForm from "../components/PageBuilderForm";

export const metadata: Metadata = {
  title: "Edit Page",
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

export default async function AdminEditPagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminSession(`/admin/pages/${id}`);

  const row = await prisma.page.findUnique({
    where: { id },
    include: {
      template: true,
    },
  });

  if (!row) {
    notFound();
  }

  const templateDto: PageTemplateDto = {
    id: row.template.id,
    key: row.template.key,
    name: row.template.name,
    description: row.template.description,
    fieldSchema: (row.template.fieldSchema ?? {}) as Record<string, unknown>,
    defaultSections: (row.template.defaultSections ?? {}) as Record<string, unknown>,
    createdAt: row.template.createdAt.toISOString(),
    updatedAt: row.template.updatedAt.toISOString(),
  };

  const pageDto: PageDetailDto = {
    id: row.id,
    slug: row.slug,
    title: row.title,
    status: row.status,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    ogImageUrl: row.ogImageUrl,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    templateId: row.templateId,
    template: {
      id: row.template.id,
      key: row.template.key,
      name: row.template.name,
    },
    isSystemPage: isSystemPageSlug(row.slug),
    sections: (row.sections ?? {}) as Record<string, unknown>,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };

  return (
    <PageBuilderForm
      mode="edit"
      templates={[templateDto]}
      initialPage={pageDto}
      isCloudinaryConfigured={checkCloudinaryConfigured()}
    />
  );
}
