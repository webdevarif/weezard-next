/**
 * @fileoverview `/admin/media` Server Component page.
 * Enforces `requireAdminSession()`, loads initial paginated `MediaAsset` rows from PostgreSQL,
 * and renders `MediaLibraryClient` even if Cloudinary credentials are not configured yet.
 */

import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import {
  DEFAULT_MEDIA_PAGE_SIZE,
  mergeMediaFolders,
} from "@/lib/validation/media";
import MediaLibraryClient from "./components/MediaLibraryClient";
import type { MediaListResponse } from "./types";

export const metadata: Metadata = {
  title: "Media Library",
};

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  await requireAdminSession("/admin/media");

  const [total, rows, distinctFolders] = await Promise.all([
    prisma.mediaAsset.count(),
    prisma.mediaAsset.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: DEFAULT_MEDIA_PAGE_SIZE,
    }),
    prisma.mediaAsset.findMany({
      distinct: ["folder"],
      select: { folder: true },
    }),
  ]);

  const initialFolders = mergeMediaFolders(
    distinctFolders.map((row) => row.folder)
  );

  const initialData: MediaListResponse = {
    items: rows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    })),
    total,
    page: 1,
    pageSize: DEFAULT_MEDIA_PAGE_SIZE,
    totalPages: total === 0 ? 0 : Math.ceil(total / DEFAULT_MEDIA_PAGE_SIZE),
    folders: initialFolders,
  };

  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey =
    process.env.CLOUDINARY_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  const isCloudinaryConfigured = Boolean(cloudName && apiKey && apiSecret);

  return (
    <MediaLibraryClient
      initialData={initialData}
      isCloudinaryConfigured={isCloudinaryConfigured}
    />
  );
}
