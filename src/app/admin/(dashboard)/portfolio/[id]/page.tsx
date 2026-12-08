/**
 * @fileoverview `/admin/portfolio/[id]` Server Component page.
 * Enforces `requireAdminSession()`, loads the target `PortfolioItem` with `thumbnail`
 * and ordered `gallery` `MediaAsset`s plus distinct category suggestions, calls `notFound()`
 * if missing, and renders `PortfolioEditorForm` in edit mode.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { toPortfolioItemDetailDto } from "@/lib/validation/portfolio";
import PortfolioEditorForm from "../components/PortfolioEditorForm";

export const metadata: Metadata = {
  title: "Edit Portfolio Project",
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

export default async function AdminEditPortfolioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdminSession(`/admin/portfolio/${id}`);

  const [row, categoryRows] = await Promise.all([
    prisma.portfolioItem.findUnique({
      where: { id },
      include: {
        thumbnail: {
          select: MEDIA_ASSET_SELECT,
        },
        gallery: {
          orderBy: { sortOrder: "asc" },
          include: {
            mediaAsset: {
              select: MEDIA_ASSET_SELECT,
            },
          },
        },
      },
    }),
    prisma.portfolioItem.findMany({
      select: { category: true },
      distinct: ["category"],
    }),
  ]);

  if (!row) {
    notFound();
  }

  const categories = Array.from(
    new Set(
      categoryRows
        .map((item) => item.category.trim())
        .filter((value) => value.length > 0)
    )
  ).sort((a, b) => a.localeCompare(b));

  const initialItem = toPortfolioItemDetailDto(row);

  return (
    <PortfolioEditorForm
      mode="edit"
      categories={categories}
      initialItem={initialItem}
      isCloudinaryConfigured={isCloudinaryConfigured()}
    />
  );
}
