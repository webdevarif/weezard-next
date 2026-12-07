"use client";

/**
 * @fileoverview Reusable `MediaPicker` modal for Slice 2 and Slice 3 admin forms.
 * Allows admins to browse/search existing library assets or upload/import a new image inline.
 */

import * as Dialog from "@radix-ui/react-dialog";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  DEFAULT_MEDIA_FOLDER,
  MEDIA_FOLDERS,
  mergeMediaFolders,
  type MediaFolder,
} from "@/lib/validation/media";
import MediaAssetGrid from "../media/components/MediaAssetGrid";
import MediaFilterBar from "../media/components/MediaFilterBar";
import MediaUploadPanel from "../media/components/MediaUploadPanel";
import type {
  MediaAssetDto,
  MediaFolderFilter,
  MediaListResponse,
} from "../media/types";

export interface MediaPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (asset: MediaAssetDto) => void;
  defaultFolder?: MediaFolder;
}

type PickerTab = "browse" | "upload";

export default function MediaPicker({
  open,
  onOpenChange,
  onSelect,
  defaultFolder = DEFAULT_MEDIA_FOLDER,
}: MediaPickerProps) {
  const [activeTab, setActiveTab] = useState<PickerTab>("browse");
  const [folders, setFolders] = useState<string[]>([...MEDIA_FOLDERS]);
  const [folder, setFolder] = useState<MediaFolderFilter>(defaultFolder);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [data, setData] = useState<MediaListResponse>({
    items: [],
    total: 0,
    page: 1,
    pageSize: 12,
    totalPages: 0,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadAssets = useCallback(
    async (targetPage: number, targetFolder: MediaFolderFilter, q: string) => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const params = new URLSearchParams({
          page: String(targetPage),
          pageSize: "12",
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
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Failed to load media library."
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!open || activeTab !== "browse") return;
    void loadAssets(page, folder, debouncedQuery);
  }, [open, activeTab, page, folder, debouncedQuery, loadAssets]);

  function handleSelectAsset(asset: MediaAssetDto) {
    onSelect(asset);
    onOpenChange(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy/50 backdrop-blur-xs" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[88vh] w-[94vw] max-w-4xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-solid border-slate-200 bg-slate-50 shadow-xl focus:outline-none">
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
            <div>
              <Dialog.Title className="font-dm-sans text-lg font-bold text-navy">
                Select Media Asset
              </Dialog.Title>
              <Dialog.Description className="text-xs text-secondary">
                Choose an existing image from your library or upload a new one.
              </Dialog.Description>
            </div>

            <Dialog.Close
              aria-label="Close media picker"
              className="rounded-lg p-1.5 text-secondary hover:bg-slate-100 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Dialog.Close>
          </div>

          {/* Mode switcher */}
          <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-6 py-2.5">
            <button
              type="button"
              onClick={() => setActiveTab("browse")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                activeTab === "browse"
                  ? "bg-navy text-white"
                  : "bg-slate-100 text-secondary hover:bg-slate-200 hover:text-navy"
              }`}
            >
              Browse Library
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("upload")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                activeTab === "upload"
                  ? "bg-navy text-white"
                  : "bg-slate-100 text-secondary hover:bg-slate-200 hover:text-navy"
              }`}
            >
              Upload / Import New
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-6">
            {activeTab === "browse" ? (
              <>
                <MediaFilterBar
                  folder={folder}
                  folders={folders}
                  onFolderChange={(next) => {
                    setFolder(next);
                    setPage(1);
                  }}
                  searchQuery={searchInput}
                  onSearchChange={(q) => {
                    setSearchInput(q);
                    setPage(1);
                  }}
                  total={data.total}
                />

                {errorMessage && (
                  <div
                    role="alert"
                    className="rounded-xl border border-solid border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
                  >
                    {errorMessage}
                  </div>
                )}

                <MediaAssetGrid
                  items={data.items}
                  selectedId={null}
                  isLoading={isLoading}
                  hasActiveFilters={
                    folder !== "all" || debouncedQuery.length > 0
                  }
                  onSelect={handleSelectAsset}
                  onClearFilters={() => {
                    setFolder("all");
                    setSearchInput("");
                    setDebouncedQuery("");
                    setPage(1);
                  }}
                />

                {data.totalPages > 1 && (
                  <div className="flex items-center justify-between rounded-xl border border-solid border-slate-200 bg-white px-4 py-2.5">
                    <span className="text-xs font-medium text-secondary">
                      Page {data.page} of {data.totalPages}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={page <= 1 || isLoading}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        Prev
                      </button>
                      <button
                        type="button"
                        disabled={page >= data.totalPages || isLoading}
                        onClick={() =>
                          setPage((p) => Math.min(data.totalPages, p + 1))
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                      >
                        Next
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <MediaUploadPanel
                defaultFolder={defaultFolder}
                folders={folders}
                onFolderCreated={(nextFolder) =>
                  setFolders((prev) => mergeMediaFolders([...prev, nextFolder]))
                }
                onUploaded={handleSelectAsset}
              />
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
