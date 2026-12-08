"use client";

/**
 * @fileoverview Upload dropzone and `https://` URL import panel for `/admin/media` and `MediaPicker`.
 * Supports drag and drop, file picker, folder selection, optional alt text, and structured error banners.
 */

import { useRef, useState } from "react";
import { AlertCircle, Link2, Loader2, Upload } from "lucide-react";
import {
  DEFAULT_MEDIA_FOLDER,
  MEDIA_FOLDERS,
  type MediaFolder,
} from "@/lib/validation/media";
import type { MediaAssetDto } from "../types";
import MediaFolderSelect from "./MediaFolderSelect";

export interface MediaUploadPanelProps {
  defaultFolder?: MediaFolder;
  folders?: string[];
  isCloudinaryConfigured?: boolean;
  onUploaded: (asset: MediaAssetDto) => void;
  onFolderCreated?: (folder: string) => void;
}

const ACCEPTED_MIME_STRING =
  "image/jpeg,image/png,image/webp,image/avif,image/svg+xml";

export default function MediaUploadPanel({
  defaultFolder = DEFAULT_MEDIA_FOLDER,
  folders = [...MEDIA_FOLDERS],
  isCloudinaryConfigured = true,
  onUploaded,
  onFolderCreated,
}: MediaUploadPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [folder, setFolder] = useState<MediaFolder>(defaultFolder);
  const [altText, setAltText] = useState("");
  const [importUrl, setImportUrl] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function handleFileUpload(file: File) {
    setErrorMessage(null);
    setStatusMessage(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      if (altText.trim()) {
        formData.append("altText", altText.trim());
      }

      const response = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json().catch(() => ({}))) as {
        item?: MediaAssetDto;
        error?: string;
      };

      if (!response.ok || !data.item) {
        const retryAfter = response.headers.get("Retry-After");
        const suffix =
          response.status === 429 && retryAfter
            ? ` Retry in ${retryAfter}s.`
            : "";
        throw new Error((data.error || "Upload failed.") + suffix);
      }

      setAltText("");
      setStatusMessage(`Uploaded ${data.item.filename}`);
      onUploaded(data.item);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Upload failed."
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleUrlImport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedUrl = importUrl.trim();
    if (!trimmedUrl) return;

    setErrorMessage(null);
    setStatusMessage(null);
    setIsUploading(true);

    try {
      const response = await fetch("/api/admin/media/import-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: trimmedUrl,
          folder,
          altText: altText.trim() || null,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        item?: MediaAssetDto;
        error?: string;
      };

      if (!response.ok || !data.item) {
        const retryAfter = response.headers.get("Retry-After");
        const suffix =
          response.status === 429 && retryAfter
            ? ` Retry in ${retryAfter}s.`
            : "";
        throw new Error((data.error || "URL import failed.") + suffix);
      }

      setImportUrl("");
      setAltText("");
      setStatusMessage(`Imported ${data.item.filename}`);
      onUploaded(data.item);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "URL import failed."
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <section
      aria-labelledby="media-upload-heading"
      className="rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="media-upload-heading"
            className="font-dm-sans text-base font-bold text-navy"
          >
            Add Media
          </h2>
          <p className="text-xs text-secondary">
            Upload JPEG, PNG, WebP, AVIF, or SVG up to 10 MB, or import from an
            https:// URL.
          </p>
        </div>
      </div>

      {!isCloudinaryConfigured && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-solid border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>
            Cloudinary server environment variables are not configured. Existing
            database assets remain browsable, while uploads, URL imports, and
            Cloudinary deletions will return 503 until configured.
          </span>
        </div>
      )}

      {/* Shared folder + alt text controls */}
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <MediaFolderSelect
          id="media-upload-folder"
          label="Target Folder"
          value={folder}
          folders={folders}
          disabled={isUploading}
          onChange={setFolder}
          onCreateFolder={onFolderCreated}
        />

        <div>
          <label
            htmlFor="media-upload-alt"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Default Alt Text (optional)
          </label>
          <input
            id="media-upload-alt"
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            disabled={isUploading}
            placeholder="Describe what this image shows"
            className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Local drag and drop zone */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload local image file. Click or press Enter to choose a file, or drag and drop here."
          onClick={() => {
            if (!isUploading) fileInputRef.current?.click();
          }}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !isUploading) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!isUploading) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (isUploading) return;
            const dropped = e.dataTransfer.files[0];
            if (dropped) void handleFileUpload(dropped);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
            isDragging
              ? "border-blue bg-blue/5"
              : "border-slate-300 bg-slate-50/70 hover:border-blue/60 hover:bg-slate-50"
          } ${isUploading ? "pointer-events-none opacity-60" : ""}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_MIME_STRING}
            className="sr-only"
            disabled={isUploading}
            onChange={(e) => {
              const selected = e.target.files?.[0];
              if (selected) void handleFileUpload(selected);
            }}
          />
          {isUploading ? (
            <Loader2
              className="mb-2 h-6 w-6 animate-spin text-blue"
              aria-hidden="true"
            />
          ) : (
            <Upload className="mb-2 h-6 w-6 text-blue" aria-hidden="true" />
          )}
          <span className="text-sm font-semibold text-navy">
            {isUploading
              ? "Uploading and verifying image..."
              : "Drop an image here or click to browse"}
          </span>
          <span className="mt-1 text-xs text-secondary">
            Max 10 MB · JPEG, PNG, WebP, AVIF, SVG
          </span>
        </div>

        {/* Remote https:// URL import */}
        <form
          onSubmit={handleUrlImport}
          className="flex flex-col justify-between rounded-xl border border-solid border-slate-200 bg-slate-50/70 p-4"
        >
          <div>
            <label
              htmlFor="media-import-url"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-navy"
            >
              <Link2 className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
              Import from https:// URL
            </label>
            <input
              id="media-import-url"
              type="url"
              value={importUrl}
              onChange={(e) => setImportUrl(e.target.value)}
              disabled={isUploading}
              placeholder="https://example.com/hero-banner.webp"
              className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            />
            <p className="mt-1.5 text-xs text-secondary">
              Server fetches and verifies bytes before storing in Cloudinary.
            </p>
          </div>

          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={isUploading || !importUrl.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy/90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
            >
              {isUploading && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              )}
              Import Image
            </button>
          </div>
        </form>
      </div>

      {errorMessage && (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-4 flex items-start gap-2 rounded-lg border border-solid border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {statusMessage && !errorMessage && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 text-xs font-medium text-emerald-700"
        >
          {statusMessage}
        </p>
      )}
    </section>
  );
}
