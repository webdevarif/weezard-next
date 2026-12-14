"use client";

/**
 * @fileoverview Folder tabs and search bar for filtering `/admin/media` and `MediaPicker`.
 */

import { Search, X } from "lucide-react";
import { MEDIA_FOLDERS } from "@/lib/validation/media";
import type { MediaFolderFilter } from "../types";

export interface MediaFilterBarProps {
  folder: MediaFolderFilter;
  folders?: string[];
  onFolderChange: (folder: MediaFolderFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  total: number;
}

export default function MediaFilterBar({
  folder,
  folders = [...MEDIA_FOLDERS],
  onFolderChange,
  searchQuery,
  onSearchChange,
  total,
}: MediaFilterBarProps) {
  const folderOptions: Array<{ value: MediaFolderFilter; label: string }> = [
    { value: "all", label: "All" },
    ...folders.map((item) => ({
      value: item,
      label: item.charAt(0).toUpperCase() + item.slice(1),
    })),
  ];
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-solid border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      {/* Folder filter tabs */}
      <div
        role="tablist"
        aria-label="Filter media by folder"
        className="flex flex-wrap items-center gap-1.5"
      >
        {folderOptions.map((option) => {
          const isActive = folder === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onFolderChange(option.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                isActive
                  ? "bg-blue text-white"
                  : "bg-slate-100 text-secondary hover:bg-slate-200 hover:text-navy"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Search & count */}
      <div className="flex items-center gap-3">
        <span className="shrink-0 text-xs font-medium text-secondary">
          {total} {total === 1 ? "asset" : "assets"}
        </span>

        <div className="relative w-full sm:w-64">
          <label htmlFor="media-search-input" className="sr-only">
            Search media by filename or alt text
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="media-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search filename or alt text..."
            className="w-full rounded-lg border border-solid border-slate-300 bg-white py-1.5 pl-8 pr-8 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
