"use client";

/**
 * @fileoverview Interactive pricing plans management controller for `/admin/pricing`.
 * Supports debounced search (`q`), `status`, and `highlighted` filters,
 * unfiltered atomic Move Up/Down reordering (`PATCH /api/admin/pricing/reorder`),
 * inline highlight & publish toggles, and deletion with confirmation.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CreditCard, Plus, Search, X } from "lucide-react";
import type { PricingPlanDto } from "@/lib/validation/pricing";
import PricingPlansTable from "./PricingPlansTable";
import {
  deletePricingPlanRequest,
  patchPricingPlanRequest,
  reorderPricingPlansRequest,
} from "./pricing-editor-validation";
import type {
  PricingHighlightedFilter,
  PricingListResponse,
  PricingStatusFilter,
} from "./types";

export interface PricingListClientProps {
  initialData: PricingListResponse;
}

export default function PricingListClient({
  initialData,
}: PricingListClientProps) {
  const [data, setData] = useState<PricingListResponse>(initialData);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<PricingStatusFilter>("ALL");
  const [highlightedFilter, setHighlightedFilter] =
    useState<PricingHighlightedFilter>("ALL");
  const [isLoading, setIsLoading] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const isFirstRender = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = setTimeout(() => {
      setDebouncedQuery(trimmed);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchPlans = useCallback(
    async (
      q: string,
      status: PricingStatusFilter,
      highlighted: PricingHighlightedFilter
    ) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setErrorMessage(null);

      try {
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (status !== "ALL") params.set("status", status);
        if (highlighted === "HIGHLIGHTED") params.set("highlighted", "true");
        if (highlighted === "STANDARD") params.set("highlighted", "false");

        const queryString = params.toString();
        const url = queryString
          ? `/api/admin/pricing?${queryString}`
          : "/api/admin/pricing";

        const response = await fetch(url, { signal: controller.signal });
        if (controller.signal.aborted) return;

        const json = (await response.json().catch(() => ({}))) as
          | (PricingListResponse & { error?: string })
          | undefined;
        if (controller.signal.aborted) return;

        if (!response.ok || !json || !Array.isArray(json.items)) {
          throw new Error(json?.error || "Failed to load pricing plans.");
        }

        setData({
          items: json.items,
          total: typeof json.total === "number" ? json.total : json.items.length,
        });
      } catch (error) {
        if (
          controller.signal.aborted ||
          (error instanceof Error && error.name === "AbortError")
        ) {
          return;
        }
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Failed to load pricing plans."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    void fetchPlans(debouncedQuery, statusFilter, highlightedFilter);
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [debouncedQuery, statusFilter, highlightedFilter, fetchPlans]);

  const hasActiveFilters =
    searchInput.trim().length > 0 ||
    debouncedQuery.length > 0 ||
    statusFilter !== "ALL" ||
    highlightedFilter !== "ALL";

  function handleClearFilters() {
    setSearchInput("");
    setDebouncedQuery("");
    setStatusFilter("ALL");
    setHighlightedFilter("ALL");
  }

  async function handleMovePlan(index: number, direction: "up" | "down") {
    if (hasActiveFilters) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= data.items.length) return;

    const reordered = [...data.items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const orderedIds = reordered.map((item) => item.id);

    setIsReordering(true);
    setErrorMessage(null);
    try {
      const updatedItems = await reorderPricingPlansRequest(orderedIds);
      setData({
        items: updatedItems,
        total: updatedItems.length,
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to reorder pricing plans."
      );
    } finally {
      setIsReordering(false);
    }
  }

  async function handleToggleHighlighted(item: PricingPlanDto) {
    const nextHighlighted = !item.isHighlighted;
    setMutatingId(item.id);
    setErrorMessage(null);
    try {
      const updated = await patchPricingPlanRequest(item.id, {
        isHighlighted: nextHighlighted,
      });
      setData((prev) => ({
        ...prev,
        items: prev.items.map((row) => (row.id === item.id ? updated : row)),
      }));

      if (
        (highlightedFilter === "HIGHLIGHTED" && !nextHighlighted) ||
        (highlightedFilter === "STANDARD" && nextHighlighted)
      ) {
        await fetchPlans(debouncedQuery, statusFilter, highlightedFilter);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to update highlight status."
      );
    } finally {
      setMutatingId(null);
    }
  }

  async function handleTogglePublishStatus(item: PricingPlanDto) {
    const nextStatus = item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    setMutatingId(item.id);
    setErrorMessage(null);
    try {
      const updated = await patchPricingPlanRequest(item.id, {
        status: nextStatus,
      });
      setData((prev) => ({
        ...prev,
        items: prev.items.map((row) => (row.id === item.id ? updated : row)),
      }));

      if (statusFilter !== "ALL" && statusFilter !== nextStatus) {
        await fetchPlans(debouncedQuery, statusFilter, highlightedFilter);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to update publish status."
      );
    } finally {
      setMutatingId(null);
    }
  }

  async function handleDelete(item: PricingPlanDto) {
    setDeletingId(item.id);
    setErrorMessage(null);
    try {
      await deletePricingPlanRequest(item.id);
      setConfirmDeleteId(null);
      await fetchPlans(debouncedQuery, statusFilter, highlightedFilter);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to delete pricing plan."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
            Pricing Plans
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Manage sitewide pricing tiers, billing labels, features, highlights, and display order.
          </p>
        </div>

        <Link
          href="/admin/pricing/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
        >
          <CreditCard className="h-4 w-4" aria-hidden="true" />
          <Plus className="-ml-1 h-3.5 w-3.5" aria-hidden="true" />
          New Pricing Plan
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-solid border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <label htmlFor="pricing-search" className="sr-only">
              Search pricing plans by name, slug, badge, or description
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="pricing-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, slug, or badge..."
              className="w-full rounded-lg border border-solid border-slate-300 bg-white py-1.5 pl-8 pr-8 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedQuery("");
                }}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-navy"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as PricingStatusFilter)
            }
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <option value="ALL">All statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <select
            aria-label="Filter by highlighted"
            value={highlightedFilter}
            onChange={(e) =>
              setHighlightedFilter(e.target.value as PricingHighlightedFilter)
            }
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <option value="ALL">All tiers</option>
            <option value="HIGHLIGHTED">Highlighted only</option>
            <option value="STANDARD">Standard only</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-xs font-semibold text-blue hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {hasActiveFilters && (
            <span className="text-xs text-amber-700">
              Clear filters to reorder plans
            </span>
          )}
          <span className="text-xs font-medium text-secondary">
            {data.total} {data.total === 1 ? "plan" : "plans"}
          </span>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-solid border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      <PricingPlansTable
        data={data}
        isLoading={isLoading}
        hasActiveFilters={hasActiveFilters}
        confirmDeleteId={confirmDeleteId}
        deletingId={deletingId}
        mutatingId={mutatingId}
        isReordering={isReordering}
        onMovePlan={(index, direction) => void handleMovePlan(index, direction)}
        onToggleHighlighted={(item) => void handleToggleHighlighted(item)}
        onTogglePublishStatus={(item) => void handleTogglePublishStatus(item)}
        onRequestDelete={setConfirmDeleteId}
        onConfirmDelete={(item) => void handleDelete(item)}
      />
    </div>
  );
}
