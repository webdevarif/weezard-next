/**
 * @fileoverview `/admin/services/new` Server Component page.
 * Enforces `requireAdminSession()`, loads all `ServiceTemplate` definitions, and renders `ServiceBuilderForm` in create mode.
 */

import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import type { ServiceTemplateDto } from "@/lib/validation/services";
import ServiceBuilderForm from "../components/ServiceBuilderForm";

export const metadata: Metadata = {
  title: "New Custom Service",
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

export default async function AdminNewServicePage() {
  await requireAdminSession("/admin/services/new");

  const rows = await prisma.serviceTemplate.findMany({
    orderBy: { name: "asc" },
  });

  const templates: ServiceTemplateDto[] = rows.map((row) => ({
    id: row.id,
    key: row.key,
    name: row.name,
    description: row.description,
    fieldSchema: (row.fieldSchema ?? {}) as Record<string, unknown>,
    defaultSections: (row.defaultSections ?? {}) as Record<string, unknown>,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  return (
    <ServiceBuilderForm
      mode="create"
      templates={templates}
      isCloudinaryConfigured={checkCloudinaryConfigured()}
    />
  );
}
