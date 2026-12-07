"use client";

/**
 * @fileoverview Inspector panel for viewing asset metadata, copying `secureUrl`,
 * updating `altText` / `folder`, and safely deleting unused assets.
 */

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Loader2,
  Save,
  Trash2,
  X,
} from "lucide-react";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import { MEDIA_FOLDERS, type MediaFolder } from "@/lib/validation/media";
import {
  formatMediaBytes,
  type MediaAssetDto,
  type MediaUsageBreakdownDto,
} from "../types";
import MediaFolderSelect from "./MediaFolderSelect";

export interface MediaDetailDrawerProps {
  asset: MediaAssetDto | null;
  folders?: string[];
  onClose: () => void;
  onUpdated: (updated: MediaAssetDto) => void;
  onDeleted: (deletedId: string) => void;
  onFolderCreated?: (folder: string) => void;
}

export default function MediaDetailDrawer({
  asset,
  folders = [...MEDIA_FOLDERS],
  onClose,
  onUpdated,
  onDeleted,
  onFolderCreated,
}: MediaDetailDrawerProps) {
  const [altText, setAltText] = useState("");
  const [folder, setFolder] = useState<MediaFolder>("general");
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [usedIn, setUsedIn] = useState<MediaUsageBreakdownDto | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const prevAssetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!asset) {
      prevAssetIdRef.current = null;
      return;
    }
    setAltText(asset.altText ?? "");
    const rawFolder = asset.folder?.trim() || "general";
    const resolvedFolder = rawFolder.startsWith("seed-assets/")
      ? "seed"
      : rawFolder.includes("/")
        ? rawFolder.split("/")[0] || "general"
        : rawFolder;
    setFolder(resolvedFolder);

    if (asset.id !== prevAssetIdRef.current) {
      prevAssetIdRef.current = asset.id;
      setCopied(false);
      setConfirmDelete(false);
      setErrorMessage(null);
      setUsedIn(null);
      setStatusMessage(null);
    }
  }, [asset]);

  if (!asset) {
    return null;
  }

  async function handleCopyUrl() {
    if (!asset) return;
    try {
      await navigator.clipboard.writeText(asset.secureUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMessage("Could not copy URL to clipboard.");
    }
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!asset) return;

    setErrorMessage(null);
    setStatusMessage(null);
    setUsedIn(null);
    setIsSaving(true);

    try {
      const response = await fetch(`/api/admin/media/${asset.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          altText: altText.trim() || null,
          folder,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        item?: MediaAssetDto;
        error?: string;
      };

      if (!response.ok || !data.item) {
        throw new Error(data.error || "Failed to update asset.");
      }

      setStatusMessage("Metadata saved.");
      onUpdated(data.item);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to update asset."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!asset) return;

    setErrorMessage(null);
    setStatusMessage(null);
    setUsedIn(null);
    setIsDeleting(true);

    try {
      const response = await fetch(`/api/admin/media/${asset.id}`, {
        method: "DELETE",
      });

      const data = (await response.json().catch(() => ({}))) as {
        deletedId?: string;
        error?: string;
        usedIn?: MediaUsageBreakdownDto;
      };

      if (response.status === 409 && data.usedIn) {
        setUsedIn(data.usedIn);
        setConfirmDelete(false);
        setErrorMessage(
          data.error || "This asset is currently referenced by content."
        );
        return;
      }

      if (!response.ok || !data.deletedId) {
        throw new Error(data.error || "Failed to delete asset.");
      }

      onDeleted(data.deletedId);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to delete asset."
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <aside
      aria-label="Selected media asset details"
      className="rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="font-dm-sans text-base font-bold text-navy">
          Asset Details
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close asset details"
          className="rounded-lg p-1.5 text-secondary hover:bg-slate-100 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Preview */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-solid border-slate-200 bg-slate-100">
        <SafeMediaImage
          asset={asset}
          fill
          sizes="360px"
          className="object-contain"
        />
      </div>

      {/* Metadata summary */}
      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 rounded-lg bg-slate-50 p-3 text-xs">
        <div className="col-span-2">
          <dt className="font-semibold text-secondary">Filename</dt>
          <dd className="truncate font-medium text-navy" title={asset.filename}>
            {asset.filename}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="font-semibold text-secondary">Public ID</dt>
          <dd className="truncate font-mono text-[11px] text-navy" title={asset.publicId}>
            {asset.publicId}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-secondary">Dimensions</dt>
          <dd className="text-navy">
            {asset.width && asset.height
              ? `${asset.width} x ${asset.height}`
              : "Vector / N/A"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-secondary">Size & Type</dt>
          <dd className="text-navy">
            {formatMediaBytes(asset.bytes)} · {asset.mimeType.replace("image/", "")}
          </dd>
        </div>
      </dl>

      {/* Copy URL */}
      <div className="mt-3">
        <button
          type="button"
          onClick={() => void handleCopyUrl()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Copied Secure URL
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy Secure URL
            </>
          )}
        </button>
      </div>

      {/* Edit altText and folder */}
      <form onSubmit={handleSave} className="mt-4 space-y-3 border-t border-slate-200 pt-4">
        <div>
          <label
            htmlFor="media-detail-alt"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Alt Text
          </label>
          <textarea
            id="media-detail-alt"
            rows={2}
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Describe this image for screen readers and SEO"
            className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
        </div>

        <MediaFolderSelect
          id="media-detail-folder"
          label="Folder"
          value={folder}
          folders={folders}
          disabled={isSaving || isDeleting}
          onChange={setFolder}
          onCreateFolder={onFolderCreated}
        />

        <button
          type="submit"
          disabled={isSaving || isDeleting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue/90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
        >
          {isSaving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          Save Changes
        </button>
      </form>

      {statusMessage && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 text-xs font-medium text-emerald-700"
        >
          {statusMessage}
        </p>
      )}

      {errorMessage && (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-3 rounded-lg border border-solid border-red-200 bg-red-50 p-3 text-xs text-red-700"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          {usedIn && (
            <ul className="mt-2 list-disc space-y-0.5 pl-5 text-[11px]">
              {usedIn.services > 0 && <li>Services: {usedIn.services}</li>}
              {usedIn.blogPosts > 0 && <li>Blog Posts: {usedIn.blogPosts}</li>}
              {usedIn.portfolioItems > 0 && (
                <li>Portfolio Thumbnails: {usedIn.portfolioItems}</li>
              )}
              {usedIn.portfolioGallery > 0 && (
                <li>Portfolio Gallery: {usedIn.portfolioGallery}</li>
              )}
            </ul>
          )}
        </div>
      )}

      {/* Delete workflow */}
      <div className="mt-4 border-t border-slate-200 pt-4">
        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            disabled={isDeleting || isSaving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-solid border-red-200 bg-red-50/70 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Delete Asset
          </button>
        ) : (
          <div className="space-y-2 rounded-lg border border-solid border-red-200 bg-red-50 p-3">
            <p className="text-xs font-medium text-red-800">
              Permanently delete this asset?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={isDeleting}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                {isDeleting && (
                  <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                )}
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={isDeleting}
                className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
