"use client";

/**
 * @fileoverview Header action bar and status/error banners for `PortfolioEditorForm`.
 */

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Save,
} from "lucide-react";
import type { PortfolioPublishStatusDto } from "@/lib/validation/portfolio";
import { STATUS_BADGE_MAP } from "./types";

export interface PortfolioEditorHeaderProps {
  mode: "create" | "edit";
  itemTitle?: string;
  itemSlug?: string;
  initialStatus?: PortfolioPublishStatusDto;
  currentStatus: PortfolioPublishStatusDto;
  isDirty: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  isCloudinaryConfigured: boolean;
  formError: string | null;
  statusMessage: string | null;
  onSaveDraft: () => void;
  onSavePrimary: () => void;
}

export default function PortfolioEditorHeader({
  mode,
  itemTitle,
  itemSlug,
  initialStatus,
  currentStatus,
  isDirty,
  isSaving,
  isDeleting,
  isCloudinaryConfigured,
  formError,
  statusMessage,
  onSaveDraft,
  onSavePrimary,
}: PortfolioEditorHeaderProps) {
  const liveHref = `/en/portfolio/${itemSlug ?? ""}`;
  const statusBadge = STATUS_BADGE_MAP[currentStatus];

  return (
    <>
      <div className="sticky top-[4.75rem] z-20 flex flex-col gap-4 rounded-xl border border-solid border-slate-200 bg-white/95 p-5 shadow-md backdrop-blur-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <Link
            href="/admin/portfolio"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Portfolio Projects
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
              {mode === "create"
                ? "Create Portfolio Project"
                : itemTitle || "Edit Portfolio Project"}
            </h1>
            <span
              className={`inline-flex rounded-full border border-solid px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
            >
              {statusBadge.label}
            </span>
            {isDirty && (
              <span className="inline-flex rounded-full border border-solid border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                Unsaved changes
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {mode === "edit" && initialStatus === "PUBLISHED" && itemSlug && (
            <a
              href={liveHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              View Live
            </a>
          )}

          <button
            type="button"
            disabled={isSaving || isDeleting}
            onClick={onSaveDraft}
            className="rounded-lg border border-solid border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-slate-50 disabled:opacity-60"
          >
            Save as Draft
          </button>

          <button
            type="button"
            disabled={isSaving || isDeleting}
            onClick={onSavePrimary}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue/90 disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {currentStatus === "DRAFT" ? "Save & Publish" : "Save Changes"}
          </button>
        </div>
      </div>

      {!isCloudinaryConfigured && (
        <div className="rounded-xl border border-solid border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Cloudinary upload credentials are not configured in this environment. You can still select existing media library assets or enter{" "}
          <code className="font-mono">/seed-assets/...</code> and{" "}
          <code className="font-mono">https://...</code> URLs.
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-solid border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-solid border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}
    </>
  );
}
