"use client";

/**
 * @fileoverview Main interactive client controller for `/admin/media`.
 * Coordinates upload/URL import, folder filtering, debounced search, pagination, and asset inspection.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MEDIA_FOLDERS, mergeMediaFolders } from "@/lib/validation/media";
import type {
  MediaAssetDto,
  MediaFolderFilter,
  MediaListResponse,
} from "../types";
import MediaAssetGrid from "./MediaAssetGrid";
import MediaDetailDrawer from "./MediaDetailDrawer";
import MediaFilterBar from "./MediaFilterBar";
import MediaUploadPanel from "./MediaUploadPanel";

export interface MediaLibraryClientProps {
  initialData: MediaListResponse;
  isCloudinaryConfigured: boolean;
}

export default function MediaLibraryClient({
  initialData,
  isCloudinaryConfigured,
}: MediaLibraryClientProps) {
  const [data, setData] = useState<MediaListResponse>(initialData);
  const [folders, setFolders] = useState<string[]>(
    () => initialData.folders ?? [...MEDIA_FOLDERS]
  );
  const [folder, setFolder] = useState<MediaFolderFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [page, setPage] = useState(initialData.page);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<MediaAssetDto | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchMediaPage = useCallback(
    async (targetPage: number, targetFolder: MediaFolderFilter, q: string) => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const params = new URLSearchParams({
          page: String(targetPage),
          pageSize: String(initialData.pageSize),
          includeFolders: "1",
        });
        if (targetFolder !== "all") {
          params.set("folder", targetFolder);
        }
        if (q) {
          params.set("q", q);
        }

        const response = await fetch(`/api/admin/media?${params.toString()}`);
        const json = (await response.json().catch(() => ({}))) as
          | (MediaListResponse & { error?: string })
          | undefined;

        if (!response.ok || !json || !Array.isArray(json.items)) {
          throw new Error(json?.error || "Failed to load media library.");
        }

        setData(json);
        if (Array.isArray(json.folders)) {
          setFolders((prev) =>
            mergeMediaFolders([...prev, ...(json.folders ?? [])])
          );
        }
      } catch (error) {
        setLoadError(
          error instanceof Error
            ? error.message
            : "Failed to load media library."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [initialData.pageSize]
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    void fetchMediaPage(page, folder, debouncedQuery);
  }, [page, folder, debouncedQuery, fetchMediaPage]);

  function handleFolderChange(nextFolder: MediaFolderFilter) {
    setFolder(nextFolder);
    setPage(1);
  }

  function handleSearchChange(nextValue: string) {
    setSearchInput(nextValue);
    setPage(1);
  }

  function handleClearFilters() {
    setFolder("all");
    setSearchInput("");
    setDebouncedQuery("");
    setPage(1);
  }

  const handleFolderCreated = useCallback((nextFolder: string) => {
    setFolders((prev) => mergeMediaFolders([...prev, nextFolder]));
  }, []);

  function handleUploaded(asset: MediaAssetDto) {
    if (asset.folder) {
      handleFolderCreated(asset.folder);
    }
    setSelectedAsset(asset);
    setPage(1);
    void fetchMediaPage(1, folder, debouncedQuery);
  }

  function handleUpdated(updated: MediaAssetDto) {
    if (updated.folder) {
      handleFolderCreated(updated.folder);
    }
    setSelectedAsset(updated);
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === updated.id ? updated : item)),
    }));
  }

  function handleDeleted() {
    setSelectedAsset(null);
    void fetchMediaPage(page, folder, debouncedQuery);
  }

  const hasActiveFilters = folder !== "all" || debouncedQuery.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
          Media Library
        </h1>
        <p className="mt-1 text-sm text-secondary">
          Upload, inspect, organize, and reuse images across pages, services,
          blogs, and portfolio items.
        </p>
      </div>

      <MediaUploadPanel
        defaultFolder={folder === "all" ? "general" : folder}
        folders={folders}
        isCloudinaryConfigured={isCloudinaryConfigured}
        onUploaded={handleUploaded}
        onFolderCreated={handleFolderCreated}
      />

      <MediaFilterBar
        folder={folder}
        folders={folders}
        onFolderChange={handleFolderChange}
        searchQuery={searchInput}
        onSearchChange={handleSearchChange}
        total={data.total}
      />

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-solid border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {loadError}
        </div>
      )}

      <div
        className={`grid gap-6 ${
          selectedAsset ? "lg:grid-cols-[1fr_340px]" : "grid-cols-1"
        }`}
      >
        <div className="space-y-4">
          <MediaAssetGrid
            items={data.items}
            selectedId={selectedAsset?.id ?? null}
            isLoading={isLoading}
            hasActiveFilters={hasActiveFilters}
            onSelect={setSelectedAsset}
            onClearFilters={handleClearFilters}
          />

          {/* Pagination */}
          {data.totalPages > 1 && (
            <nav
              aria-label="Media pagination"
              className="flex items-center justify-between rounded-xl border border-solid border-slate-200 bg-white px-4 py-3 shadow-sm"
            >
              <span className="text-xs font-medium text-secondary">
                Page {data.page} of {data.totalPages}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || isLoading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= data.totalPages || isLoading}
                  onClick={() =>
                    setPage((p) => Math.min(data.totalPages, p + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </nav>
          )}
        </div>

        {selectedAsset && (
          <MediaDetailDrawer
            asset={selectedAsset}
            folders={folders}
            onClose={() => setSelectedAsset(null)}
            onUpdated={handleUpdated}
            onDeleted={handleDeleted}
            onFolderCreated={handleFolderCreated}
          />
        )}
      </div>
    </div>
  );
}
