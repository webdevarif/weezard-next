"use client";

/**
 * @fileoverview Thumbnail selector (`MediaPicker` in `portfolio` folder) and ordered
 * `PortfolioMedia` gallery editor (Add via `MediaPicker`, edit `altText`/`caption`, Move Up/Down, Remove).
 */

import { ArrowDown, ArrowUp, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import type { PortfolioThumbnailDto } from "@/lib/validation/portfolio";
import {
  isPreviewableImageUrl,
  type PortfolioFieldErrors,
  type PortfolioGalleryDraftItem,
} from "./types";

export interface PortfolioMediaFieldsProps {
  title: string;
  thumbnail: PortfolioThumbnailDto | null;
  gallery: PortfolioGalleryDraftItem[];
  fieldErrors: PortfolioFieldErrors;
  onPickThumbnail: () => void;
  onClearThumbnail: () => void;
  onAddGalleryImage: () => void;
  onUpdateGalleryItem: (
    index: number,
    patch: Partial<{ altText: string; caption: string }>
  ) => void;
  onMoveGalleryItem: (index: number, direction: "up" | "down") => void;
  onRemoveGalleryItem: (index: number) => void;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue";

export default function PortfolioMediaFields({
  title,
  thumbnail,
  gallery,
  fieldErrors,
  onPickThumbnail,
  onClearThumbnail,
  onAddGalleryImage,
  onUpdateGalleryItem,
  onMoveGalleryItem,
  onRemoveGalleryItem,
}: PortfolioMediaFieldsProps) {
  const canPreviewThumbnail =
    Boolean(thumbnail) && isPreviewableImageUrl(thumbnail?.secureUrl);

  return (
    <section
      aria-labelledby="portfolio-media-heading"
      className="space-y-5 rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm"
    >
      <div>
        <h2
          id="portfolio-media-heading"
          className="font-dm-sans text-base font-bold text-navy"
        >
          Thumbnail &amp; Case Study Gallery
        </h2>
        <p className="mt-0.5 text-xs text-secondary">
          Select a project thumbnail and manage ordered case study gallery images via the Media Library (`portfolio` folder).
        </p>
      </div>

      {/* Thumbnail Picker */}
      <div className="space-y-3 rounded-xl border border-solid border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-navy">
            Project Thumbnail
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPickThumbnail}
              className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            >
              <ImageIcon className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
              {thumbnail ? "Change Thumbnail" : "Select Thumbnail"}
            </button>
            {thumbnail && (
              <button
                type="button"
                onClick={onClearThumbnail}
                aria-label="Clear thumbnail"
                className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-white">
          {canPreviewThumbnail && thumbnail ? (
            <SafeMediaImage
              asset={thumbnail}
              alt={thumbnail.altText || title || "Portfolio thumbnail preview"}
              fill
              sizes="(max-width: 768px) 100vw, 480px"
              className="object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-1 text-xs text-slate-400">
              <ImageIcon className="h-5 w-5" aria-hidden="true" />
              <span>No thumbnail selected</span>
            </div>
          )}
        </div>

        {thumbnail && (
          <p className="truncate font-mono text-[11px] text-secondary">
            {thumbnail.filename}
            {thumbnail.width && thumbnail.height
              ? ` · ${thumbnail.width}×${thumbnail.height}`
              : ""}
          </p>
        )}
        {fieldErrors.thumbnailId && (
          <p className="text-xs text-red-600">{fieldErrors.thumbnailId}</p>
        )}
      </div>

      {/* Ordered Gallery List */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold text-navy">
              Case Study Gallery ({gallery.length}/30)
            </h3>
            <p className="text-[11px] text-secondary">
              Images map in order to the case study hero, feature banner, and opportunity gallery.
            </p>
          </div>
          <button
            type="button"
            disabled={gallery.length >= 30}
            onClick={onAddGalleryImage}
            className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
            Add Gallery Image
          </button>
        </div>

        {fieldErrors.gallery && (
          <p className="text-xs text-red-600">{fieldErrors.gallery}</p>
        )}

        {gallery.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-4 py-8 text-center text-xs text-secondary">
            No gallery images attached yet. Click &ldquo;Add Gallery Image&rdquo; to attach assets from the media library.
          </div>
        ) : (
          <div className="space-y-3">
            {gallery.map((item, index) => {
              const canPreview = isPreviewableImageUrl(
                item.mediaAsset?.secureUrl
              );
              return (
                <div
                  key={item.localKey}
                  className="flex flex-col gap-3 rounded-xl border border-solid border-slate-200 bg-slate-50/60 p-3.5 sm:flex-row sm:items-start"
                >
                  <div className="relative flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-solid border-slate-200 bg-white sm:w-32">
                    {canPreview ? (
                      <SafeMediaImage
                        asset={item.mediaAsset}
                        alt={
                          item.altText ||
                          item.mediaAsset.altText ||
                          item.mediaAsset.filename
                        }
                        fill
                        sizes="128px"
                        className="object-cover"
                      />
                    ) : (
                      <ImageIcon
                        className="h-5 w-5 text-slate-300"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="truncate font-mono text-[11px] font-semibold text-navy">
                        #{index + 1} · {item.mediaAsset.filename}
                      </span>

                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => onMoveGalleryItem(index, "up")}
                          aria-label={`Move gallery image ${index + 1} up`}
                          className="rounded-md border border-solid border-slate-200 bg-white p-1 text-secondary hover:bg-slate-100 hover:text-navy disabled:opacity-40"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={index === gallery.length - 1}
                          onClick={() => onMoveGalleryItem(index, "down")}
                          aria-label={`Move gallery image ${index + 1} down`}
                          className="rounded-md border border-solid border-slate-200 bg-white p-1 text-secondary hover:bg-slate-100 hover:text-navy disabled:opacity-40"
                        >
                          <ArrowDown
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveGalleryItem(index)}
                          aria-label={`Remove gallery image ${index + 1}`}
                          className="rounded-md border border-solid border-red-200 bg-white p-1 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`gallery-alt-${index}`}
                          className="mb-1 block text-[11px] font-semibold text-navy"
                        >
                          Alt Text
                        </label>
                        <input
                          id={`gallery-alt-${index}`}
                          type="text"
                          maxLength={200}
                          value={item.altText}
                          onChange={(e) =>
                            onUpdateGalleryItem(index, {
                              altText: e.target.value,
                            })
                          }
                          placeholder="Accessible image description"
                          className={INPUT_CLASS}
                        />
                        {fieldErrors[`gallery.${index}.altText`] && (
                          <p className="mt-1 text-xs text-red-600">
                            {fieldErrors[`gallery.${index}.altText`]}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`gallery-caption-${index}`}
                          className="mb-1 block text-[11px] font-semibold text-navy"
                        >
                          Caption
                        </label>
                        <input
                          id={`gallery-caption-${index}`}
                          type="text"
                          maxLength={300}
                          value={item.caption}
                          onChange={(e) =>
                            onUpdateGalleryItem(index, {
                              caption: e.target.value,
                            })
                          }
                          placeholder="Optional visual caption"
                          className={INPUT_CLASS}
                        />
                        {fieldErrors[`gallery.${index}.caption`] && (
                          <p className="mt-1 text-xs text-red-600">
                            {fieldErrors[`gallery.${index}.caption`]}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
