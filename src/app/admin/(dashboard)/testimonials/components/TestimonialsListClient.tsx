"use client";

/**
 * @fileoverview Interactive testimonials management controller for `/admin/testimonials`.
 * Supports debounced search (`q`), `status`, `source`, `category`, and `featured` filters,
 * Clear Filters button, Google Places live sync panel, unfiltered full-set Move Up/Down reordering,
 * quick moderation status actions (Approve / Hide / Pending), `isFeatured` toggles, pagination,
 * and inline delete confirmation.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageSquareQuote, Plus, Search, X } from "lucide-react";
import { TESTIMONIAL_CATEGORIES } from "@/lib/validation/cms";
import type {
  TestimonialDto,
  TestimonialStatusDto,
} from "@/lib/validation/testimonials";
import GoogleSyncPanel from "./GoogleSyncPanel";
import TestimonialsTable from "./TestimonialsTable";
import {
  deleteTestimonialRequest,
  patchTestimonialRequest,
  reorderTestimonialsRequest,
} from "./testimonial-validation";
import type {
  GoogleSyncResult,
  TestimonialFeaturedFilter,
  TestimonialSourceFilter,
  TestimonialStatusFilter,
  TestimonialsListResponse,
} from "./types";

export interface TestimonialsListClientProps {
  initialData: TestimonialsListResponse;
}

export default function TestimonialsListClient({
  initialData,
}: TestimonialsListClientProps) {
  const [data, setData] = useState<TestimonialsListResponse>(initialData);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<TestimonialStatusFilter>("ALL");
  const [sourceFilter, setSourceFilter] =
    useState<TestimonialSourceFilter>("ALL");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [featuredFilter, setFeaturedFilter] =
    useState<TestimonialFeaturedFilter>("ALL");
  const [page, setPage] = useState(initialData.page);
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
      setDebouncedQuery((prev) => {
        if (prev !== trimmed) {
          setPage(1);
        }
        return trimmed;
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchItems = useCallback(
    async (
      targetPage: number,
      q: string,
      status: TestimonialStatusFilter,
      source: TestimonialSourceFilter,
      category: string,
      featured: TestimonialFeaturedFilter
    ) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setErrorMessage(null);

      try {
        const params = new URLSearchParams({
          page: String(targetPage),
          pageSize: String(initialData.pageSize),
        });
        if (q) params.set("q", q);
        if (status !== "ALL") params.set("status", status);
        if (source !== "ALL") params.set("source", source);
        if (category) params.set("category", category);
        if (featured === "FEATURED") params.set("featured", "true");
        if (featured === "STANDARD") params.set("featured", "false");

        const response = await fetch(
          `/api/admin/testimonials?${params.toString()}`,
          { signal: controller.signal }
        );
        if (controller.signal.aborted) return;

        const json = (await response.json().catch(() => ({}))) as
          | (TestimonialsListResponse & { error?: string })
          | undefined;
        if (controller.signal.aborted) return;

        if (!response.ok || !json || !Array.isArray(json.items)) {
          throw new Error(json?.error || "Failed to load testimonials.");
        }

        if (
          json.items.length === 0 &&
          targetPage > 1 &&
          typeof json.totalPages === "number" &&
          json.totalPages > 0 &&
          targetPage > json.totalPages
        ) {
          setPage(json.totalPages);
          return;
        }

        setData((prev) => ({
          items: json.items,
          allOrderedIds: Array.isArray(json.allOrderedIds)
            ? json.allOrderedIds
            : json.items.map((item) => item.id),
          total: typeof json.total === "number" ? json.total : json.items.length,
          page: typeof json.page === "number" ? json.page : targetPage,
          pageSize:
            typeof json.pageSize === "number"
              ? json.pageSize
              : initialData.pageSize,
          totalPages: typeof json.totalPages === "number" ? json.totalPages : 1,
          googleSync: json.googleSync ?? prev.googleSync,
        }));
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
            : "Failed to load testimonials."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [initialData.pageSize]
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    void fetchItems(
      page,
      debouncedQuery,
      statusFilter,
      sourceFilter,
      categoryFilter,
      featuredFilter
    );
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [
    page,
    debouncedQuery,
    statusFilter,
    sourceFilter,
    categoryFilter,
    featuredFilter,
    fetchItems,
  ]);

  const hasActiveFilters =
    searchInput.trim().length > 0 ||
    debouncedQuery.length > 0 ||
    statusFilter !== "ALL" ||
    sourceFilter !== "ALL" ||
    categoryFilter !== "" ||
    featuredFilter !== "ALL";

  function handleClearFilters() {
    setSearchInput("");
    setDebouncedQuery("");
    setStatusFilter("ALL");
    setSourceFilter("ALL");
    setCategoryFilter("");
    setFeaturedFilter("ALL");
    setPage(1);
  }

  async function handleMoveItem(itemId: string, direction: "up" | "down") {
    if (hasActiveFilters) return;

    const baseOrderedIds =
      data.allOrderedIds.length > 0
        ? [...data.allOrderedIds]
        : data.items.map((item) => item.id);
    const currentIndex = baseOrderedIds.indexOf(itemId);
    if (currentIndex < 0) return;

    const targetIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= baseOrderedIds.length) return;

    const [moved] = baseOrderedIds.splice(currentIndex, 1);
    baseOrderedIds.splice(targetIndex, 0, moved);

    setIsReordering(true);
    setErrorMessage(null);
    try {
      const result = await reorderTestimonialsRequest(baseOrderedIds);
      const start = (page - 1) * data.pageSize;
      const pagedItems = result.items.slice(start, start + data.pageSize);
      const nextTotal = result.items.length;
      setData((prev) => ({
        ...prev,
        items: pagedItems,
        allOrderedIds: result.orderedIds,
        total: nextTotal,
        totalPages:
          nextTotal === 0 ? 0 : Math.ceil(nextTotal / prev.pageSize),
      }));
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to reorder testimonials."
      );
    } finally {
      setIsReordering(false);
    }
  }

  async function handleToggleFeatured(item: TestimonialDto) {
    const nextFeatured = !item.isFeatured;
    setMutatingId(item.id);
    setErrorMessage(null);
    try {
      const updated = await patchTestimonialRequest(item.id, {
        isFeatured: nextFeatured,
      });
      setData((prev) => ({
        ...prev,
        items: prev.items.map((row) => (row.id === item.id ? updated : row)),
      }));

      if (
        (featuredFilter === "FEATURED" && !nextFeatured) ||
        (featuredFilter === "STANDARD" && nextFeatured)
      ) {
        const nextPage = data.items.length === 1 && page > 1 ? page - 1 : page;
        if (nextPage !== page) {
          setPage(nextPage);
        } else {
          await fetchItems(
            nextPage,
            debouncedQuery,
            statusFilter,
            sourceFilter,
            categoryFilter,
            featuredFilter
          );
        }
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to update featured status."
      );
    } finally {
      setMutatingId(null);
    }
  }

  async function handleChangeStatus(
    item: TestimonialDto,
    nextStatus: TestimonialStatusDto
  ) {
    setMutatingId(item.id);
    setErrorMessage(null);
    try {
      const updated = await patchTestimonialRequest(item.id, {
        status: nextStatus,
      });
      setData((prev) => ({
        ...prev,
        items: prev.items.map((row) => (row.id === item.id ? updated : row)),
      }));

      if (statusFilter !== "ALL" && statusFilter !== nextStatus) {
        const nextPage = data.items.length === 1 && page > 1 ? page - 1 : page;
        if (nextPage !== page) {
          setPage(nextPage);
        } else {
          await fetchItems(
            nextPage,
            debouncedQuery,
            statusFilter,
            sourceFilter,
            categoryFilter,
            featuredFilter
          );
        }
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to update moderation status."
      );
    } finally {
      setMutatingId(null);
    }
  }

  async function handleDelete(item: TestimonialDto) {
    setDeletingId(item.id);
    setErrorMessage(null);
    try {
      await deleteTestimonialRequest(item.id);
      setConfirmDeleteId(null);
      const nextPage = data.items.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        await fetchItems(
          nextPage,
          debouncedQuery,
          statusFilter,
          sourceFilter,
          categoryFilter,
          featuredFilter
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to delete testimonial."
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function handleGoogleSyncComplete(result: GoogleSyncResult) {
    setData((prev) => ({
      ...prev,
      googleSync: {
        ...prev.googleSync,
        lastSyncedAt: result.syncedAt,
      },
    }));
    await fetchItems(
      page,
      debouncedQuery,
      statusFilter,
      sourceFilter,
      categoryFilter,
      featuredFilter
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
            Testimonials
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Moderate client reviews, sync Google Places feedback, feature key
            testimonials, and manage display order.
          </p>
        </div>

        <Link
          href="/admin/testimonials/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
        >
          <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
          <Plus className="-ml-1 h-3.5 w-3.5" aria-hidden="true" />
          New Testimonial
        </Link>
      </div>

      <GoogleSyncPanel
        googleSync={data.googleSync}
        onSyncComplete={handleGoogleSyncComplete}
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-solid border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <label htmlFor="testimonials-search" className="sr-only">
              Search testimonials by author, role, company, quote, or category
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="testimonials-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search author, company, or quote..."
              className="w-full rounded-lg border border-solid border-slate-300 bg-white py-1.5 pl-8 pr-8 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedQuery("");
                  setPage(1);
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
            onChange={(e) => {
              setStatusFilter(e.target.value as TestimonialStatusFilter);
              setPage(1);
            }}
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <option value="ALL">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="HIDDEN">Hidden</option>
          </select>

          <select
            aria-label="Filter by source"
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value as TestimonialSourceFilter);
              setPage(1);
            }}
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <option value="ALL">All sources</option>
            <option value="MANUAL">Manual</option>
            <option value="GOOGLE">Google</option>
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <option value="">All categories</option>
            {TESTIMONIAL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by featured"
            value={featuredFilter}
            onChange={(e) => {
              setFeaturedFilter(e.target.value as TestimonialFeaturedFilter);
              setPage(1);
            }}
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <option value="ALL">All reviews</option>
            <option value="FEATURED">Featured only</option>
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
              Clear filters to reorder testimonials
            </span>
          )}
          <span className="text-xs font-medium text-secondary">
            {data.total} {data.total === 1 ? "testimonial" : "testimonials"}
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

      <TestimonialsTable
        data={data}
        page={page}
        isLoading={isLoading}
        hasActiveFilters={hasActiveFilters}
        confirmDeleteId={confirmDeleteId}
        deletingId={deletingId}
        mutatingId={mutatingId}
        isReordering={isReordering}
        onPageChange={setPage}
        onMoveItem={(itemId, direction) =>
          void handleMoveItem(itemId, direction)
        }
        onToggleFeatured={(item) => void handleToggleFeatured(item)}
        onChangeStatus={(item, nextStatus) =>
          void handleChangeStatus(item, nextStatus)
        }
        onRequestDelete={setConfirmDeleteId}
        onConfirmDelete={(item) => void handleDelete(item)}
      />
    </div>
  );
}
