"use client";

/**
 * @fileoverview Presentational table and pagination controls for `/admin/pages`.
 */

import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Lock,
  Pencil,
  Trash2,
} from "lucide-react";
import type { PageSummaryDto } from "@/lib/validation/pages";
import {
  formatAdminDate,
  STATUS_BADGE_MAP,
  type PagesListResponse,
} from "./types";

export interface PagesTableProps {
  data: PagesListResponse;
  page: number;
  isLoading: boolean;
  hasActiveFilters: boolean;
  confirmDeleteId: string | null;
  deletingId: string | null;
  onPageChange: (nextPage: number) => void;
  onRequestDelete: (id: string | null) => void;
  onConfirmDelete: (item: PageSummaryDto) => void;
}

export default function PagesTable({
  data,
  page,
  isLoading,
  hasActiveFilters,
  confirmDeleteId,
  deletingId,
  onPageChange,
  onRequestDelete,
  onConfirmDelete,
}: PagesTableProps) {
  return (
    <>
      <div className="overflow-hidden rounded-xl border border-solid border-slate-200 bg-white shadow-sm">
        {data.items.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="font-dm-sans text-base font-semibold text-navy">
              {hasActiveFilters ? "No pages match your filters" : "No pages found"}
            </p>
            <p className="mt-1 text-sm text-secondary">
              {hasActiveFilters
                ? "Try clearing your search or filter selections."
                : "Create a custom page from any of your seeded templates."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-secondary">
                <tr>
                  <th scope="col" className="px-5 py-3">Page</th>
                  <th scope="col" className="px-4 py-3">Template</th>
                  <th scope="col" className="px-4 py-3">Type</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Updated</th>
                  <th scope="col" className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-slate-100 ${isLoading ? "opacity-60" : ""}`}>
                {data.items.map((item) => {
                  const statusBadge = STATUS_BADGE_MAP[item.status];
                  const liveHref =
                    item.slug === "home" ? "/en" : `/en/${item.slug}`;
                  const isConfirming = confirmDeleteId === item.id;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/admin/pages/${item.id}`}
                          className="font-dm-sans font-bold text-navy hover:text-blue"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-0.5 font-mono text-xs text-secondary">
                          {item.slug === "home" ? "/" : `/${item.slug}`}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-md border border-solid border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-navy">
                          {item.template.name}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        {item.isSystemPage ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-solid border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            System
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full border border-solid border-slate-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-secondary">
                            Custom
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border border-solid px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
                        >
                          {statusBadge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-secondary">
                        {formatAdminDate(item.updatedAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={deletingId === item.id}
                              onClick={() => onConfirmDelete(item)}
                              className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                            >
                              {deletingId === item.id ? "Deleting..." : "Confirm"}
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === item.id}
                              onClick={() => onRequestDelete(null)}
                              className="rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy hover:bg-slate-50"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center justify-end gap-2">
                            {item.status === "PUBLISHED" && (
                              <a
                                href={liveHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`View ${item.title} live`}
                                className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-secondary transition-colors hover:bg-slate-100 hover:text-navy"
                              >
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                View
                              </a>
                            )}
                            <Link
                              href={`/admin/pages/${item.id}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-slate-50"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </Link>
                            {!item.isSystemPage && (
                              <button
                                type="button"
                                onClick={() => onRequestDelete(item.id)}
                                aria-label={`Delete ${item.title}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-solid border-red-200 bg-red-50/70 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Delete
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {data.totalPages > 1 && (
        <nav
          aria-label="Pages pagination"
          className="flex items-center justify-between rounded-xl border border-solid border-slate-200 bg-white px-4 py-3 shadow-sm"
        >
          <span className="text-xs font-medium text-secondary">
            Page {data.page} of {data.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || isLoading}
              onClick={() => onPageChange(Math.max(1, page - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50 disabled:opacity-50"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Previous
            </button>
            <button
              type="button"
              disabled={page >= data.totalPages || isLoading}
              onClick={() => onPageChange(Math.min(data.totalPages, page + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50 disabled:opacity-50"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </>
  );
}
