/**
 * @fileoverview Shared client DTOs and formatting helpers for `/admin/media` and `MediaPicker`.
 */

import type { MediaFolder } from "@/lib/validation/media";

export interface MediaAssetDto {
  id: string;
  publicId: string;
  url: string;
  secureUrl: string;
  filename: string;
  mimeType: string;
  bytes: number;
  width: number | null;
  height: number | null;
  altText: string | null;
  folder: string | null;
  uploadedById: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MediaListResponse {
  items: MediaAssetDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  folders?: string[];
}

export interface MediaUsageBreakdownDto {
  services: number;
  blogPosts: number;
  portfolioItems: number;
  portfolioGallery: number;
}

export type MediaFolderFilter = "all" | MediaFolder;

/**
 * Formats byte counts into a concise human readable label.
 */
export function formatMediaBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
