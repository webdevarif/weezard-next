"use client";

/**
 * @fileoverview Interactive blog posts management controller for `/admin/blog`.
 * Supports debounced search (`q`), `status`, `category`, and `featured` filters,
 * pagination, inline featured/publish toggles, and deletion with confirmation.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FileText, Plus, Search, X } from "lucide-react";
import type { BlogPostSummaryDto } from "@/lib/validation/blog";
import BlogPostsTable from "./BlogPostsTable";
import {
  deleteBlogPostRequest,
  patchBlogPostRequest,
} from "./blog-editor-validation";
import type {
  BlogFeaturedFilter,
  BlogListResponse,
  BlogStatusFilter,
} from "./types";

export interface BlogListClientProps {
  initialData: BlogListResponse;
}

export default function BlogListClient({ initialData }: BlogListClientProps) {
  const [data, setData] = useState<BlogListResponse>(initialData);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<BlogStatusFilter>("ALL");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [featuredFilter, setFeaturedFilter] =
    useState<BlogFeaturedFilter>("ALL");
  const [page, setPage] = useState(initialData.page);
  const [isLoading, setIsLoading] = useState(false);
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

  const fetchPosts = useCallback(
    async (
      targetPage: number,
      q: string,
      status: BlogStatusFilter,
      category: string,
      featured: BlogFeaturedFilter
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

        const response = await fetch(`/api/admin/blog?${params.toString()}`, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        const json = (await response.json().catch(() => ({}))) as
          | (BlogListResponse & { error?: string })
          | undefined;
        if (controller.signal.aborted) return;

        if (!response.ok || !json || !Array.isArray(json.items)) {
          throw new Error(json?.error || "Failed to load blog posts.");
        }

        setData(json);
      } catch (error) {
        if (
          controller.signal.aborted ||
          (error instanceof Error && error.name === "AbortError")
        ) {
          return;
        }
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load blog posts."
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
    void fetchPosts(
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
    fetchPosts,
  ]);

  function handleClearFilters() {
    setSearchInput("");
    setDebouncedQuery("");
    setStatusFilter("ALL");
    setCategoryFilter("");
    setFeaturedFilter("ALL");
    setPage(1);
  }

  async function handleToggleFeatured(item: BlogPostSummaryDto) {
    setMutatingId(item.id);
    setErrorMessage(null);
    try {
      const updated = await patchBlogPostRequest(item.id, {
        isFeatured: !item.isFeatured,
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

  async function handleTogglePublishStatus(item: BlogPostSummaryDto) {
    const nextStatus = item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    setMutatingId(item.id);
    setErrorMessage(null);
    try {
      const updated = await patchBlogPostRequest(item.id, {
        status: nextStatus,
      });
      setData((prev) => ({
        ...prev,
        items: prev.items.map((row) =>
          row.id === item.id
            ? {
                ...row,
                status: updated.status,
                publishedAt: updated.publishedAt,
                updatedAt: updated.updatedAt,
              }
            : row
        ),
      }));
      if (statusFilter !== "ALL" && statusFilter !== nextStatus) {
        await fetchPosts(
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

  async function handleDelete(item: BlogPostSummaryDto) {
    setDeletingId(item.id);
    setErrorMessage(null);
    try {
      await deleteBlogPostRequest(item.id);
      setConfirmDeleteId(null);
      const nextPage = data.items.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        await fetchPosts(
          nextPage,
          debouncedQuery,
          statusFilter,
          categoryFilter,
          featuredFilter
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to delete blog post."
      );
    } finally {
      setDeletingId(null);
    }
  }

  const hasActiveFilters =
    debouncedQuery.length > 0 ||
    statusFilter !== "ALL" ||
    categoryFilter !== "" ||
    featuredFilter !== "ALL";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
            Blog Posts
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Write, edit, organize into blocks, and publish articles to /blog.
          </p>
        </div>

        <Link
          href="/admin/blog/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          <Plus className="h-3.5 w-3.5 -ml-1" aria-hidden="true" />
          New Blog Post
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-solid border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <label htmlFor="blog-search" className="sr-only">
              Search blog posts by title, slug, excerpt, or category
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="blog-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title, slug, or topic..."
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
              setStatusFilter(e.target.value as BlogStatusFilter);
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
              setFeaturedFilter(e.target.value as BlogFeaturedFilter);
              setPage(1);
            }}
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <option value="ALL">All posts</option>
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

        <span className="text-xs font-medium text-secondary">
          {data.total} {data.total === 1 ? "post" : "posts"}
        </span>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-solid border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      <BlogPostsTable
        data={data}
        page={page}
        isLoading={isLoading}
        hasActiveFilters={hasActiveFilters}
        confirmDeleteId={confirmDeleteId}
        deletingId={deletingId}
        mutatingId={mutatingId}
        onPageChange={setPage}
        onToggleFeatured={(item) => void handleToggleFeatured(item)}
        onTogglePublishStatus={(item) => void handleTogglePublishStatus(item)}
        onRequestDelete={setConfirmDeleteId}
        onConfirmDelete={(item) => void handleDelete(item)}
      />
    </div>
  );
}
