"use client";

/**
 * @fileoverview Reusable folder selector with inline custom folder creation for
 * `MediaUploadPanel` and `MediaDetailDrawer`.
 */

import { useState } from "react";
import { FolderPlus } from "lucide-react";
import {
  formatZodError,
  mediaFolderSchema,
  mergeMediaFolders,
  normalizeMediaFolderInput,
} from "@/lib/validation/media";

export interface MediaFolderSelectProps {
  id: string;
  label: string;
  value: string;
  folders: string[];
  disabled?: boolean;
  onChange: (folder: string) => void;
  onCreateFolder?: (newFolder: string) => void;
}

export default function MediaFolderSelect({
  id,
  label,
  value,
  folders,
  disabled = false,
  onChange,
  onCreateFolder,
}: MediaFolderSelectProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [draftFolder, setDraftFolder] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const availableFolders = mergeMediaFolders([...folders, value]);

  function handleAddFolder() {
    const normalized = normalizeMediaFolderInput(draftFolder);
    const parsed = mediaFolderSchema.safeParse(normalized);
    if (!parsed.success) {
      setErrorMessage(formatZodError(parsed.error));
      return;
    }

    onCreateFolder?.(parsed.data);
    onChange(parsed.data);
    setDraftFolder("");
    setErrorMessage(null);
    setIsAdding(false);
  }

  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-semibold text-navy">
          {label}
        </label>
        {!isAdding && (
          <button
            type="button"
            onClick={() => {
              setIsAdding(true);
              setErrorMessage(null);
            }}
            disabled={disabled}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold text-blue transition-colors hover:bg-blue/10 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <FolderPlus className="h-3 w-3" aria-hidden="true" />
            New folder
          </button>
        )}
      </div>

      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
      >
        {availableFolders.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      {isAdding && (
        <div className="mt-2 rounded-lg border border-solid border-slate-200 bg-slate-50 p-2.5">
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={draftFolder}
              onChange={(e) => {
                setDraftFolder(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddFolder();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  setIsAdding(false);
                  setDraftFolder("");
                  setErrorMessage(null);
                }
              }}
              placeholder="e.g. hero-banners"
              aria-label="New folder name"
              className="min-w-0 flex-1 rounded-md border border-solid border-slate-300 bg-white px-2.5 py-1.5 text-xs text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            />
            <button
              type="button"
              onClick={handleAddFolder}
              className="rounded-md bg-blue px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setDraftFolder("");
                setErrorMessage(null);
              }}
              className="rounded-md border border-solid border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            >
              Cancel
            </button>
          </div>
          {errorMessage && (
            <p role="alert" className="mt-1.5 text-[11px] text-red-700">
              {errorMessage}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
