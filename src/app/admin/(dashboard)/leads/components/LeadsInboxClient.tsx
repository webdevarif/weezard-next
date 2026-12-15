"use client";

/**
 * @fileoverview Interactive leads inbox controller for `/admin/leads`.
 * Supports live per-status summary tabs highlighting unread `NEW` leads,
 * debounced search (`q`), `status` and `source` filters, Clear Filters action,
 * quick status updates (`PATCH /api/admin/leads/[id]`), pagination with step-back/clamping,
 * and inline delete confirmation (`DELETE /api/admin/leads/[id]`).
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { Inbox, Search, X } from "lucide-react";
import LeadStatusSummaryTabs from "./LeadStatusSummaryTabs";
import LeadsTable from "./LeadsTable";
import {
  deleteLeadRequest,
  fetchLeadsRequest,
  patchLeadRequest,
} from "./lead-requests";
import {
  LEAD_SOURCE_BADGE_MAP,
  LEAD_SOURCES,
  LEAD_STATUSES,
  LEAD_STATUS_BADGE_MAP,
  type LeadDto,
  type LeadSourceFilter,
  type LeadStatusDto,
  type LeadStatusFilter,
  type LeadsListResponse,
} from "./types";

export interface LeadsInboxClientProps {
  initialData: LeadsListResponse;
}

export default function LeadsInboxClient({
  initialData,
}: LeadsInboxClientProps) {
  const [data, setData] = useState<LeadsListResponse>(initialData);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatusFilter>("ALL");
  const [sourceFilter, setSourceFilter] = useState<LeadSourceFilter>("ALL");
  const [page, setPage] = useState(initialData.page);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const isFirstRender = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);
  const dataPageRef = useRef(initialData.page);
  const skipNextFetchRef = useRef(false);

  useEffect(() => {
    dataPageRef.current = data.page;
  }, [data.page]);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === debouncedQuery) return;
    const timer = setTimeout(() => {
      setDebouncedQuery(trimmed);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput, debouncedQuery]);

  const fetchItems = useCallback(
    async (
      targetPage: number,
      q: string,
      status: LeadStatusFilter,
      source: LeadSourceFilter
    ) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setErrorMessage(null);

      try {
        const json = await fetchLeadsRequest({
          page: targetPage,
          pageSize: initialData.pageSize,
          q,
          status,
          source,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        // Clamp stale page 2+ back to totalPages (or 1 when empty) so admins are never stranded.
        if (json.items.length === 0 && targetPage > 1) {
          if (
            typeof json.totalPages === "number" &&
            json.totalPages > 0 &&
            targetPage > json.totalPages
          ) {
            setPage(json.totalPages);
            return;
          }
          if (json.totalPages === 0) {
            setPage(1);
            return;
          }
        }

        setData((prev) => ({
          items: json.items,
          total: typeof json.total === "number" ? json.total : json.items.length,
          page: typeof json.page === "number" ? json.page : targetPage,
          pageSize:
            typeof json.pageSize === "number"
              ? json.pageSize
              : initialData.pageSize,
          totalPages: typeof json.totalPages === "number" ? json.totalPages : 0,
          counts: json.counts ?? prev.counts,
        }));
      } catch (error) {
        if (
          controller.signal.aborted ||
          (error instanceof Error && error.name === "AbortError")
        ) {
          return;
        }
        if (targetPage !== dataPageRef.current) {
          skipNextFetchRef.current = true;
          setPage(dataPageRef.current);
        }
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load leads."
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
    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false;
      return;
    }
    void fetchItems(page, debouncedQuery, statusFilter, sourceFilter);
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [page, debouncedQuery, statusFilter, sourceFilter, fetchItems]);

  const hasActiveFilters =
    searchInput.trim().length > 0 ||
    debouncedQuery.length > 0 ||
    statusFilter !== "ALL" ||
    sourceFilter !== "ALL";

  function handleSelectStatus(nextStatus: LeadStatusFilter) {
    setStatusFilter(nextStatus);
    setPage(1);
  }

  function handleClearFilters() {
    setSearchInput("");
    setDebouncedQuery("");
    setStatusFilter("ALL");
    setSourceFilter("ALL");
    setPage(1);
  }

  async function handleChangeStatus(item: LeadDto, nextStatus: LeadStatusDto) {
    if (item.status === nextStatus) return;

    setMutatingId(item.id);
    setErrorMessage(null);
    try {
      const updated = await patchLeadRequest(item.id, { status: nextStatus });

      setData((prev) => {
        const nextCounts = { ...prev.counts };
        if (item.status !== updated.status) {
          nextCounts[item.status] = Math.max(0, nextCounts[item.status] - 1);
          nextCounts[updated.status] = nextCounts[updated.status] + 1;
        }
        return {
          ...prev,
          items: prev.items.map((row) => (row.id === item.id ? updated : row)),
          counts: nextCounts,
        };
      });

      if (statusFilter !== "ALL" && statusFilter !== updated.status) {
        const nextPage = data.items.length === 1 && page > 1 ? page - 1 : page;
        if (nextPage !== page) {
          setPage(nextPage);
        } else {
          await fetchItems(nextPage, debouncedQuery, statusFilter, sourceFilter);
        }
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to update lead status."
      );
    } finally {
      setMutatingId(null);
    }
  }

  async function handleDelete(item: LeadDto) {
    setDeletingId(item.id);
    setErrorMessage(null);
    try {
      await deleteLeadRequest(item.id);
      setConfirmDeleteId(null);

      const nextPage = data.items.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        await fetchItems(nextPage, debouncedQuery, statusFilter, sourceFilter);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to delete lead."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
              Leads Inbox
            </h1>
            {data.counts.NEW > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-solid border-blue/30 bg-blue/10 px-2.5 py-0.5 text-xs font-semibold text-blue">
                <Inbox className="h-3.5 w-3.5" aria-hidden="true" />
                {data.counts.NEW} unread new
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-secondary">
            Review incoming contact, consultation, and blog quote inquiries,
            track follow-up status, and record internal triage notes.
          </p>
        </div>
      </div>

      {/* Per-status summary tabs */}
      <LeadStatusSummaryTabs
        counts={data.counts}
        activeStatus={statusFilter}
        onSelectStatus={handleSelectStatus}
      />

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-solid border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-72">
            <label htmlFor="leads-search" className="sr-only">
              Search leads by name, email, company, service interest, or message
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="leads-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, email, company, or message..."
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
            onChange={(e) =>
              handleSelectStatus(e.target.value as LeadStatusFilter)
            }
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <option value="ALL">All statuses</option>
            {LEAD_STATUSES.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {LEAD_STATUS_BADGE_MAP[statusOption].label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by source"
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value as LeadSourceFilter);
              setPage(1);
            }}
            className="rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <option value="ALL">All sources</option>
            {LEAD_SOURCES.map((sourceOption) => (
              <option key={sourceOption} value={sourceOption}>
                {LEAD_SOURCE_BADGE_MAP[sourceOption].label}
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

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-secondary">
            {data.total} {data.total === 1 ? "lead" : "leads"}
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

      <LeadsTable
        data={data}
        page={page}
        isLoading={isLoading}
        hasActiveFilters={hasActiveFilters}
        confirmDeleteId={confirmDeleteId}
        deletingId={deletingId}
        mutatingId={mutatingId}
        onPageChange={setPage}
        onChangeStatus={(item, nextStatus) =>
          void handleChangeStatus(item, nextStatus)
        }
        onRequestDelete={setConfirmDeleteId}
        onConfirmDelete={(item) => void handleDelete(item)}
      />
    </div>
  );
}
