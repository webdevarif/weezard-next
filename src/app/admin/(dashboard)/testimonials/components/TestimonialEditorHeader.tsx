"use client";

/**
 * @fileoverview Header action bar and status/error banners for `TestimonialEditorForm`.
 */

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Save,
} from "lucide-react";
import type { TestimonialStatusDto } from "@/lib/validation/testimonials";
import { TESTIMONIAL_STATUS_BADGE_MAP } from "./types";

export interface TestimonialEditorHeaderProps {
  mode: "create" | "edit";
  authorName?: string;
  currentStatus: TestimonialStatusDto;
  isDirty: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  formError: string | null;
  statusMessage: string | null;
  onSave: () => void;
}

export default function TestimonialEditorHeader({
  mode,
  authorName,
  currentStatus,
  isDirty,
  isSaving,
  isDeleting,
  formError,
  statusMessage,
  onSave,
}: TestimonialEditorHeaderProps) {
  const statusBadge = TESTIMONIAL_STATUS_BADGE_MAP[currentStatus];

  return (
    <>
      <div className="sticky top-[4.75rem] z-20 flex flex-col gap-4 rounded-xl border border-solid border-slate-200 bg-white/95 p-5 shadow-md backdrop-blur-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <Link
            href="/admin/testimonials"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Testimonials
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
              {mode === "create"
                ? "Create Testimonial"
                : authorName || "Edit Testimonial"}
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
          <Link
            href="/admin/testimonials"
            className="rounded-lg border border-solid border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="button"
            disabled={isSaving || isDeleting}
            onClick={onSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue/90 disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {mode === "create" ? "Save Testimonial" : "Save Changes"}
          </button>
        </div>
      </div>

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
