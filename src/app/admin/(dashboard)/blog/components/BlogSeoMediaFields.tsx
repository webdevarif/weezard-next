"use client";

/**
 * @fileoverview Cover image `MediaPicker` selector, SEO metadata inputs (`seoTitle`, `seoDescription`),
 * and delete danger zone for `/admin/blog`.
 */

import { Image as ImageIcon, Trash2 } from "lucide-react";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import type { BlogCoverImageDto } from "@/lib/validation/blog";
import { isPreviewableImageUrl } from "./types";

export interface BlogSeoMediaFieldsProps {
  title: string;
  coverImage: BlogCoverImageDto | null;
  seoTitle: string;
  seoDescription: string;
  fieldErrors: Record<string, string>;
  onPickCoverImage: () => void;
  onClearCoverImage: () => void;
  onSeoChange: (field: "seoTitle" | "seoDescription", value: string) => void;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue";

export function BlogSeoMediaFields({
  title,
  coverImage,
  seoTitle,
  seoDescription,
  fieldErrors,
  onPickCoverImage,
  onClearCoverImage,
  onSeoChange,
}: BlogSeoMediaFieldsProps) {
  const canPreviewCover =
    Boolean(coverImage) && isPreviewableImageUrl(coverImage?.secureUrl);

  return (
    <section
      aria-labelledby="blog-media-seo-heading"
      className="rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-4">
        <h2
          id="blog-media-seo-heading"
          className="font-dm-sans text-base font-bold text-navy"
        >
          Cover Image &amp; SEO Metadata
        </h2>
        <p className="mt-0.5 text-xs text-secondary">
          Select a cover image from your media library (`blog` folder) and customize Open Graph search metadata.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Relational coverImageId MediaPicker */}
        <div className="space-y-3 rounded-xl border border-solid border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-navy">
              Cover Image Asset
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPickCoverImage}
                className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
              >
                <ImageIcon className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
                {coverImage ? "Change Cover Image" : "Select Cover Image"}
              </button>
              {coverImage && (
                <button
                  type="button"
                  onClick={onClearCoverImage}
                  aria-label="Clear cover image"
                  className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-white">
            {canPreviewCover && coverImage ? (
              <SafeMediaImage
                asset={coverImage}
                alt={coverImage.altText || title || "Blog cover preview"}
                fill
                sizes="(max-width: 768px) 100vw, 480px"
                className="object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-1 text-xs text-slate-400">
                <ImageIcon className="h-5 w-5" aria-hidden="true" />
                <span>No cover image selected</span>
              </div>
            )}
          </div>

          {coverImage && (
            <p className="truncate font-mono text-[11px] text-secondary">
              {coverImage.filename}
              {coverImage.width && coverImage.height
                ? ` · ${coverImage.width}×${coverImage.height}`
                : ""}
            </p>
          )}
          {fieldErrors.coverImageId && (
            <p className="text-xs text-red-600">{fieldErrors.coverImageId}</p>
          )}
        </div>

        {/* SEO fields */}
        <div className="space-y-4">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="blog-seo-title"
                className="text-xs font-semibold text-navy"
              >
                SEO Title
              </label>
              <span className="text-[11px] text-secondary">
                {seoTitle.length}/160
              </span>
            </div>
            <input
              id="blog-seo-title"
              type="text"
              maxLength={160}
              value={seoTitle}
              onChange={(e) => onSeoChange("seoTitle", e.target.value)}
              placeholder="Custom meta title for search engines"
              className={INPUT_CLASS}
            />
            {fieldErrors.seoTitle && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.seoTitle}
              </p>
            )}
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="blog-seo-description"
                className="text-xs font-semibold text-navy"
              >
                SEO Description
              </label>
              <span className="text-[11px] text-secondary">
                {seoDescription.length}/320
              </span>
            </div>
            <textarea
              id="blog-seo-description"
              rows={4}
              maxLength={320}
              value={seoDescription}
              onChange={(e) => onSeoChange("seoDescription", e.target.value)}
              placeholder="Concise summary displayed in search snippets and social cards"
              className={INPUT_CLASS}
            />
            {fieldErrors.seoDescription && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.seoDescription}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function BlogDeleteDangerZone({
  confirmDelete,
  isDeleting,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: {
  confirmDelete: boolean;
  isDeleting: boolean;
  onRequestDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}) {
  return (
    <section className="rounded-xl border border-solid border-red-200 bg-red-50/40 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-dm-sans text-sm font-bold text-red-900">
            Delete Blog Post
          </h2>
          <p className="text-xs text-red-700">
            Permanently removes this article and unpublishes its live URL.
          </p>
        </div>
        {!confirmDelete ? (
          <button
            type="button"
            onClick={onRequestDelete}
            className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Delete Post
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isDeleting}
              onClick={onConfirmDelete}
              className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {isDeleting ? "Deleting..." : "Confirm Delete"}
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={onCancelDelete}
              className="rounded-lg border border-solid border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
