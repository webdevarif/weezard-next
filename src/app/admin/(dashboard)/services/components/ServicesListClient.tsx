"use client";

/**
 * @fileoverview Interactive services management controller for `/admin/services`.
 * Supports debounced search, status/template filters, pagination, and custom service deletion.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Briefcase, Plus, Search, X } from "lucide-react";
import type {
  PublishStatusDto,
  ServiceSummaryDto,
  ServiceTemplateRefDto,
} from "@/lib/validation/services";
import ServicesTable from "./ServicesTable";
import type { ServicesListResponse } from "./types";

export interface ServicesListClientProps {
  initialData: ServicesListResponse;
  templates: ServiceTemplateRefDto[];
}

export default function ServicesListClient({
  initialData,
  templates,
}: ServicesListClientProps) {
  const [data, setData] = useState<ServicesListResponse>(initialData);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | PublishStatusDto>("");
  const [templateKeyFilter, setTemplateKeyFilter] = useState("");
  const [page, setPage] = useState(initialData.page);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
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

  const fetchServices = useCallback(
    async (
      targetPage: number,
      q: string,
      status: "" | PublishStatusDto,
      templateKey: string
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
        if (status) params.set("status", status);
        if (templateKey) params.set("templateKey", templateKey);

        const response = await fetch(`/api/admin/services?${params.toString()}`, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        const json = (await response.json().catch(() => ({}))) as
          | (ServicesListResponse & { error?: string })
          | undefined;
        if (controller.signal.aborted) return;

        if (!response.ok || !json || !Array.isArray(json.items)) {
          throw new Error(json?.error || "Failed to load services.");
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
          error instanceof Error ? error.message : "Failed to load services."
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
    void fetchServices(page, debouncedQuery, statusFilter, templateKeyFilter);
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [page, debouncedQuery, statusFilter, templateKeyFilter, fetchServices]);

  function handleClearFilters() {
    setSearchInput("");
    setDebouncedQuery("");
    setStatusFilter("");
    setTemplateKeyFilter("");
    setPage(1);
  }

  async function handleDelete(item: ServiceSummaryDto) {
    if (item.isSystemService) return;
    setDeletingId(item.id);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/admin/services/${item.id}`, {
        method: "DELETE",
      });
      const json = (await response.json().catch(() => ({}))) as {
        deleted?: boolean;
        error?: string;
      };
      if (!response.ok || !json.deleted) {
        throw new Error(json.error || "Failed to delete service.");
      }
      setConfirmDeleteId(null);
      const nextPage = data.items.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        await fetchServices(nextPage, debouncedQuery, statusFilter, templateKeyFilter);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to delete service."
      );
    } finally {
      setDeletingId(null);
    }
  }

  const hasActiveFilters =
    debouncedQuery.length > 0 || statusFilter !== "" || templateKeyFilter !== "";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
            Services
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Manage core services and launch new dynamic service landing pages from reusable templates.
          </p>
        </div>

        <Link
          href="/admin/services/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
        >
          <Briefcase className="h-4 w-4" aria-hidden="true" />
          <Plus className="h-3.5 w-3.5 -ml-1" aria-hidden="true" />
          New Custom Service
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-solid border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <label htmlFor="services-search" className="sr-only">
              Search services by title or slug
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="services-search"
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
              }}
              placeholder="Search title or slug..."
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
              setStatusFilter(e.target.value as "" | PublishStatusDto);
              setPage(1);
            }}
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <option value="">All statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <select
            aria-label="Filter by template"
            value={templateKeyFilter}
            onChange={(e) => {
              setTemplateKeyFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <option value="">All templates</option>
            {templates.map((tpl) => (
              <option key={tpl.id} value={tpl.key}>
                {tpl.name}
              </option>
            ))}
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
          {data.total} {data.total === 1 ? "service" : "services"}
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

      <ServicesTable
        data={data}
        page={page}
        isLoading={isLoading}
        hasActiveFilters={hasActiveFilters}
        confirmDeleteId={confirmDeleteId}
        deletingId={deletingId}
        onPageChange={setPage}
        onRequestDelete={setConfirmDeleteId}
        onConfirmDelete={(item) => void handleDelete(item)}
      />
    </div>
  );
}
