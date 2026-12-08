"use client";

/**
 * @fileoverview Interactive portfolio management controller for `/admin/portfolio`.
 * Supports debounced search (`q`), `status`, `category`, and `featured` filters,
 * pagination, unfiltered full-set Move Up/Down reordering (`PATCH /api/admin/portfolio/reorder`),
 * inline featured & publish toggles, and deletion with confirmation.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Briefcase, Plus, Search, X } from "lucide-react";
import type { PortfolioItemSummaryDto } from "@/lib/validation/portfolio";
import PortfolioTable from "./PortfolioTable";
import {
  deletePortfolioItemRequest,
  patchPortfolioItemRequest,
  reorderPortfolioItemsRequest,
} from "./portfolio-editor-validation";
import type {
  PortfolioFeaturedFilter,
  PortfolioListResponse,
  PortfolioStatusFilter,
} from "./types";

export interface PortfolioListClientProps {
  initialData: PortfolioListResponse;
}

export default function PortfolioListClient({
  initialData,
}: PortfolioListClientProps) {
  const [data, setData] = useState<PortfolioListResponse>(initialData);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<PortfolioStatusFilter>("ALL");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [featuredFilter, setFeaturedFilter] =
    useState<PortfolioFeaturedFilter>("ALL");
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
      status: PortfolioStatusFilter,
      category: string,
      featured: PortfolioFeaturedFilter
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
        if (category) params.set("category", category);
        if (featured === "FEATURED") params.set("featured", "true");
        if (featured === "STANDARD") params.set("featured", "false");

        const response = await fetch(
          `/api/admin/portfolio?${params.toString()}`,
          { signal: controller.signal }
        );
        if (controller.signal.aborted) return;

        const json = (await response.json().catch(() => ({}))) as
          | (PortfolioListResponse & { error?: string })
          | undefined;
        if (controller.signal.aborted) return;

        if (!response.ok || !json || !Array.isArray(json.items)) {
          throw new Error(json?.error || "Failed to load portfolio projects.");
        }

        setData({
          items: json.items,
          categories: Array.isArray(json.categories)
            ? json.categories
            : initialData.categories,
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
            : "Failed to load portfolio projects."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [initialData.categories, initialData.pageSize]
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
    categoryFilter,
    featuredFilter,
    fetchItems,
  ]);

  const hasActiveFilters =
    searchInput.trim().length > 0 ||
    debouncedQuery.length > 0 ||
    statusFilter !== "ALL" ||
    categoryFilter !== "" ||
    featuredFilter !== "ALL";

  function handleClearFilters() {
    setSearchInput("");
    setDebouncedQuery("");
    setStatusFilter("ALL");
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
      const result = await reorderPortfolioItemsRequest(baseOrderedIds);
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
          : "Failed to reorder portfolio projects."
      );
    } finally {
      setIsReordering(false);
    }
  }

  async function handleToggleFeatured(item: PortfolioItemSummaryDto) {
    const nextFeatured = !item.isFeatured;
    setMutatingId(item.id);
    setErrorMessage(null);
    try {
      const updated = await patchPortfolioItemRequest(item.id, {
        isFeatured: nextFeatured,
      });
      setData((prev) => ({
        ...prev,
        items: prev.items.map((row) =>
          row.id === item.id
            ? {
                ...row,
                isFeatured: updated.isFeatured,
                updatedAt: updated.updatedAt,
              }
            : row
        ),
      }));

      if (
        (featuredFilter === "FEATURED" && !nextFeatured) ||
        (featuredFilter === "STANDARD" && nextFeatured)
      ) {
        await fetchItems(
          page,
          debouncedQuery,
          statusFilter,
          categoryFilter,
          featuredFilter
        );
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

  async function handleTogglePublishStatus(item: PortfolioItemSummaryDto) {
    const nextStatus = item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    setMutatingId(item.id);
    setErrorMessage(null);
    try {
      const updated = await patchPortfolioItemRequest(item.id, {
        status: nextStatus,
      });
      setData((prev) => ({
        ...prev,
        items: prev.items.map((row) =>
          row.id === item.id
            ? {
                ...row,
                status: updated.status,
                updatedAt: updated.updatedAt,
              }
            : row
        ),
      }));

      if (statusFilter !== "ALL" && statusFilter !== nextStatus) {
        await fetchItems(
          page,
          debouncedQuery,
          statusFilter,
          categoryFilter,
          featuredFilter
        );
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

  async function handleDelete(item: PortfolioItemSummaryDto) {
    setDeletingId(item.id);
    setErrorMessage(null);
    try {
      await deletePortfolioItemRequest(item.id);
      setConfirmDeleteId(null);
      const nextPage = data.items.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        await fetchItems(
          nextPage,
          debouncedQuery,
          statusFilter,
          categoryFilter,
          featuredFilter
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to delete portfolio project."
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
            Portfolio Projects
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Manage client case studies, featured showcase items, ordered galleries, and display order.
          </p>
        </div>

        <Link
          href="/admin/portfolio/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
        >
          <Briefcase className="h-4 w-4" aria-hidden="true" />
          <Plus className="-ml-1 h-3.5 w-3.5" aria-hidden="true" />
          New Portfolio Project
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-solid border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <label htmlFor="portfolio-search" className="sr-only">
              Search portfolio projects by title, slug, client, or category
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="portfolio-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title, client, or slug..."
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
              setStatusFilter(e.target.value as PortfolioStatusFilter);
              setPage(1);
            }}
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <option value="ALL">All statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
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
            {data.categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by featured"
            value={featuredFilter}
            onChange={(e) => {
              setFeaturedFilter(e.target.value as PortfolioFeaturedFilter);
              setPage(1);
            }}
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <option value="ALL">All projects</option>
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
              Clear filters to reorder projects
            </span>
          )}
          <span className="text-xs font-medium text-secondary">
            {data.total} {data.total === 1 ? "project" : "projects"}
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

      <PortfolioTable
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
        onTogglePublishStatus={(item) => void handleTogglePublishStatus(item)}
        onRequestDelete={setConfirmDeleteId}
        onConfirmDelete={(item) => void handleDelete(item)}
      />
    </div>
  );
}
