"use client";

/**
 * @fileoverview On-demand Google Places reviews sync control panel for `/admin/testimonials`.
 * Displays configuration status (`Configured` vs `Not Configured`), last synced timestamp,
 * `defaultCategory` & `autoApprove` options, and sync result summary banner.
 */

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { TESTIMONIAL_CATEGORIES } from "@/lib/validation/cms";
import type { TestimonialCategoryDto } from "@/lib/validation/testimonials";
import { syncGoogleReviewsRequest } from "./testimonial-validation";
import {
  formatSyncTimestamp,
  type GoogleSyncResult,
  type GoogleSyncState,
} from "./types";

export interface GoogleSyncPanelProps {
  googleSync: GoogleSyncState;
  onSyncComplete: (result: GoogleSyncResult) => Promise<void> | void;
}

export default function GoogleSyncPanel({
  googleSync,
  onSyncComplete,
}: GoogleSyncPanelProps) {
  const [defaultCategory, setDefaultCategory] =
    useState<TestimonialCategoryDto>("Website Design");
  const [autoApprove, setAutoApprove] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncSummary, setSyncSummary] = useState<GoogleSyncResult | null>(null);

  async function handleSync() {
    if (!googleSync.configured || isSyncing) return;

    setIsSyncing(true);
    setSyncError(null);
    setSyncSummary(null);

    try {
      const result = await syncGoogleReviewsRequest({
        defaultCategory,
        autoApprove,
      });
      setSyncSummary(result);
      await onSyncComplete(result);
    } catch (error) {
      setSyncError(
        error instanceof Error
          ? error.message
          : "Failed to sync Google reviews."
      );
    } finally {
      setIsSyncing(false);
    }
  }

  return (
    <section
      aria-label="Google Places Live Reviews Sync"
      className="rounded-xl border border-solid border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-dm-sans text-sm font-bold text-navy">
              Google Places Live Reviews Sync
            </h2>
            <span
              className={`inline-flex rounded-full border border-solid px-2.5 py-0.5 text-xs font-semibold ${
                googleSync.configured
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-amber-200 bg-amber-50 text-amber-800"
              }`}
            >
              {googleSync.configured ? "Configured" : "Not Configured"}
            </span>
          </div>
          <p className="text-xs text-secondary">
            Last synced:{" "}
            <span className="font-medium text-navy">
              {formatSyncTimestamp(googleSync.lastSyncedAt)}
            </span>
          </p>
          {!googleSync.configured && (
            <p className="text-xs text-amber-800">
              Set <code className="font-mono">GOOGLE_PLACES_API_KEY</code> and{" "}
              <code className="font-mono">GOOGLE_PLACE_ID</code> in your server
              environment to enable live Google review imports.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="google-sync-default-category"
              className="text-xs font-semibold text-navy"
            >
              Default Category
            </label>
            <select
              id="google-sync-default-category"
              aria-label="Default category for synced reviews"
              value={defaultCategory}
              disabled={!googleSync.configured || isSyncing}
              onChange={(e) =>
                setDefaultCategory(e.target.value as TestimonialCategoryDto)
              }
              className="rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1.5 text-xs text-navy disabled:bg-slate-50 disabled:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            >
              {TESTIMONIAL_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-navy">
            <input
              type="checkbox"
              checked={autoApprove}
              disabled={!googleSync.configured || isSyncing}
              onChange={(e) => setAutoApprove(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue focus:ring-blue disabled:opacity-50"
            />
            Auto-approve imported reviews
          </label>

          <button
            type="button"
            disabled={!googleSync.configured || isSyncing}
            onClick={() => void handleSync()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            {isSyncing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isSyncing ? "Syncing..." : "Sync Google Reviews"}
          </button>
        </div>
      </div>

      {syncError && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-solid border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{syncError}</span>
        </div>
      )}

      {syncSummary && (
        <div
          role="status"
          className="mt-3 flex items-center gap-2 rounded-lg border border-solid border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Synced{syncSummary.placeName ? ` ${syncSummary.placeName}` : ""}:{" "}
            <strong>{syncSummary.created}</strong> created,{" "}
            <strong>{syncSummary.updated}</strong> updated,{" "}
            <strong>{syncSummary.skipped}</strong> skipped.
          </span>
        </div>
      )}
    </section>
  );
}
