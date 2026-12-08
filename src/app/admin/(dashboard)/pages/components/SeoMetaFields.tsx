"use client";

/**
 * @fileoverview SEO metadata fields (`seoTitle`, `seoDescription`, `ogImageUrl`) with `MediaPicker` integration.
 */

import { Image as ImageIcon, Trash2 } from "lucide-react";
import { isPreviewableImageUrl, type MediaPickerCallback } from "./types";

export interface SeoMetaFieldsProps {
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  errors: Record<string, string>;
  onChange: (field: "seoTitle" | "seoDescription" | "ogImageUrl", value: string) => void;
  onOpenMediaPicker: (onPicked: MediaPickerCallback) => void;
}

export default function SeoMetaFields({
  seoTitle,
  seoDescription,
  ogImageUrl,
  errors,
  onChange,
  onOpenMediaPicker,
}: SeoMetaFieldsProps) {
  const canPreview = isPreviewableImageUrl(ogImageUrl);

  return (
    <section
      aria-labelledby="seo-meta-heading"
      className="rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-4">
        <h2
          id="seo-meta-heading"
          className="font-dm-sans text-base font-bold text-navy"
        >
          SEO & Social Sharing
        </h2>
        <p className="mt-0.5 text-xs text-secondary">
          Optional search engine metadata and Open Graph preview image. Blank fields fall back to site defaults.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-4">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="page-seo-title"
                className="text-xs font-semibold text-navy"
              >
                SEO Title
              </label>
              <span className="text-[11px] text-secondary">
                {seoTitle.length}/160
              </span>
            </div>
            <input
              id="page-seo-title"
              type="text"
              maxLength={160}
              value={seoTitle}
              onChange={(e) => onChange("seoTitle", e.target.value)}
              placeholder="Custom meta title for search engines"
              className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            />
            {errors.seoTitle && (
              <p className="mt-1 text-xs text-red-600">{errors.seoTitle}</p>
            )}
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="page-seo-description"
                className="text-xs font-semibold text-navy"
              >
                SEO Description
              </label>
              <span className="text-[11px] text-secondary">
                {seoDescription.length}/320
              </span>
            </div>
            <textarea
              id="page-seo-description"
              rows={3}
              maxLength={320}
              value={seoDescription}
              onChange={(e) => onChange("seoDescription", e.target.value)}
              placeholder="Concise summary displayed in search snippets and link previews"
              className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            />
            {errors.seoDescription && (
              <p className="mt-1 text-xs text-red-600">{errors.seoDescription}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="page-og-image-url"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Open Graph Image URL
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="page-og-image-url"
              type="text"
              value={ogImageUrl}
              onChange={(e) => onChange("ogImageUrl", e.target.value)}
              placeholder="https://... or /seed-assets/..."
              className="flex-1 rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onOpenMediaPicker((asset) =>
                    onChange("ogImageUrl", asset.secureUrl)
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
              >
                <ImageIcon className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
                Pick Media
              </button>
              {ogImageUrl && (
                <button
                  type="button"
                  onClick={() => onChange("ogImageUrl", "")}
                  aria-label="Clear OG image"
                  className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </button>
              )}
            </div>
          </div>
          {errors.ogImageUrl && (
            <p className="mt-1 text-xs text-red-600">{errors.ogImageUrl}</p>
          )}

          <div className="mt-3 flex h-32 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50">
            {canPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={ogImageUrl}
                alt="Open Graph preview"
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-1 text-xs text-slate-400">
                <ImageIcon className="h-5 w-5" aria-hidden="true" />
                <span>No OG image selected</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
