"use client";

/**
 * @fileoverview Responsive asset grid for `/admin/media` and `MediaPicker` with loading and empty states.
 */

import { ImageIcon } from "lucide-react";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { formatMediaBytes, type MediaAssetDto } from "../types";

export interface MediaAssetGridProps {
  items: MediaAssetDto[];
  selectedId: string | null;
  isLoading: boolean;
  hasActiveFilters: boolean;
  onSelect: (asset: MediaAssetDto) => void;
  onClearFilters?: () => void;
}

export default function MediaAssetGrid({
  items,
  selectedId,
  isLoading,
  hasActiveFilters,
  onSelect,
  onClearFilters,
}: MediaAssetGridProps) {
  if (isLoading) {
    return (
      <div
        aria-label="Loading media assets"
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
      >
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-xl border border-solid border-slate-200 bg-white p-2.5"
          >
            <div className="aspect-[4/3] animate-pulse rounded-lg bg-slate-200" />
            <div className="mt-2.5 h-3.5 w-3/4 animate-pulse rounded bg-slate-200" />
            <div className="mt-1.5 h-3 w-1/2 animate-pulse rounded bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-solid border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-secondary">
          <ImageIcon className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-3 font-dm-sans text-base font-bold text-navy">
          No media assets found
        </h3>
        <p className="mt-1 max-w-sm text-sm text-secondary">
          {hasActiveFilters
            ? "No assets matched your current folder or search query."
            : "Upload your first image or import one from an https:// URL above."}
        </p>
        {hasActiveFilters && onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 rounded-lg border border-solid border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-navy hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            Clear Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <ul
      aria-label="Media assets"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
    >
      {items.map((asset) => {
        const isSelected = asset.id === selectedId;
        return (
          <li key={asset.id}>
            <button
              type="button"
              onClick={() => onSelect(asset)}
              aria-pressed={isSelected}
              className={`group flex w-full flex-col overflow-hidden rounded-xl border border-solid bg-white p-2.5 text-left shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                isSelected
                  ? "border-blue ring-2 ring-blue"
                  : "border-slate-200 hover:border-slate-300 hover:shadow"
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-100">
                <SafeMediaImage
                  asset={asset}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                />
                {asset.folder && (
                  <span className="absolute left-2 top-2 rounded-md bg-navy/80 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                    {asset.folder}
                  </span>
                )}
              </div>

              <div className="mt-2.5 min-w-0">
                <p
                  className="truncate text-xs font-semibold text-navy"
                  title={asset.filename}
                >
                  {asset.filename}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-secondary">
                  {asset.width && asset.height
                    ? `${asset.width}x${asset.height} · `
                    : ""}
                  {formatMediaBytes(asset.bytes)}
                </p>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
