"use client";

/**
 * @fileoverview Core page metadata fields (`title`, `slug`, `status`) and custom page delete confirmation card.
 */

import { Lock, Trash2 } from "lucide-react";
import { isReservedPageSlug } from "@/lib/cms/page-slugs";
import type { PublishStatusDto } from "@/lib/validation/pages";

export interface PageDetailsFieldsProps {
  title: string;
  slug: string;
  status: PublishStatusDto;
  isSystemPage: boolean;
  fieldErrors: Record<string, string>;
  onTitleChange: (nextTitle: string) => void;
  onSlugChange: (nextSlug: string) => void;
  onStatusChange: (nextStatus: PublishStatusDto) => void;
}

export function PageDetailsFields({
  title,
  slug,
  status,
  isSystemPage,
  fieldErrors,
  onTitleChange,
  onSlugChange,
  onStatusChange,
}: PageDetailsFieldsProps) {
  const normalizedSlug = slug.trim().toLowerCase();
  const showReservedSlugWarning =
    !isSystemPage && normalizedSlug.length > 0 && isReservedPageSlug(normalizedSlug);

  return (
    <section className="rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-dm-sans text-base font-bold text-navy">
        Page Details
      </h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <div>
          <label htmlFor="page-title" className="mb-1 block text-xs font-semibold text-navy">
            Page Title <span className="text-red-600">*</span>
          </label>
          <input
            id="page-title"
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="e.g. Summer Growth Campaign"
            className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
          {fieldErrors.title && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.title}</p>
          )}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="page-slug" className="text-xs font-semibold text-navy">
              URL Slug <span className="text-red-600">*</span>
            </label>
            {isSystemPage && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Locked
              </span>
            )}
          </div>
          <input
            id="page-slug"
            type="text"
            value={slug}
            disabled={isSystemPage}
            onChange={(e) => onSlugChange(e.target.value)}
            placeholder="e.g. summer-growth-campaign"
            className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 font-mono text-sm text-navy placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
          {isSystemPage ? (
            <p className="mt-1 text-[11px] text-secondary">
              Core system page URLs cannot be renamed or deleted.
            </p>
          ) : showReservedSlugWarning ? (
            <p className="mt-1 text-xs text-red-600">
              Slug &ldquo;{normalizedSlug}&rdquo; is reserved and cannot be used for a custom page.
            </p>
          ) : fieldErrors.slug ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.slug}</p>
          ) : (
            <p className="mt-1 text-[11px] text-secondary">
              Live path: <code className="font-mono">/en/{normalizedSlug || "..."}</code>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="page-status" className="mb-1 block text-xs font-semibold text-navy">
            Publish Status
          </label>
          <select
            id="page-status"
            value={status}
            onChange={(e) => onStatusChange(e.target.value as PublishStatusDto)}
            className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <option value="DRAFT">Draft (hidden from public)</option>
            <option value="PUBLISHED">Published (live)</option>
            <option value="ARCHIVED">Archived (hidden)</option>
          </select>
        </div>
      </div>
    </section>
  );
}

export function PageDeleteDangerZone({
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
            Delete Custom Page
          </h2>
          <p className="text-xs text-red-700">
            Permanently removes this page and unpublishes its live URL.
          </p>
        </div>
        {!confirmDelete ? (
          <button
            type="button"
            onClick={onRequestDelete}
            className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Delete Page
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
