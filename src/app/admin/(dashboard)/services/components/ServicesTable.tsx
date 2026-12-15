"use client";

/**
 * @fileoverview Presentational table and pagination controls for `/admin/services`.
 */

import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Image as ImageIcon,
  Lock,
  Pencil,
  Trash2,
} from "lucide-react";
import type { ServiceSummaryDto } from "@/lib/validation/services";
import {
  formatAdminDate,
  isPreviewableImageUrl,
  STATUS_BADGE_MAP,
  type ServicesListResponse,
} from "./types";

export interface ServicesTableProps {
  data: ServicesListResponse;
  page: number;
  isLoading: boolean;
  hasActiveFilters: boolean;
  confirmDeleteId: string | null;
  deletingId: string | null;
  onPageChange: (nextPage: number) => void;
  onRequestDelete: (id: string | null) => void;
  onConfirmDelete: (item: ServiceSummaryDto) => void;
}

export default function ServicesTable({
  data,
  page,
  isLoading,
  hasActiveFilters,
  confirmDeleteId,
  deletingId,
  onPageChange,
  onRequestDelete,
  onConfirmDelete,
}: ServicesTableProps) {
  return (
    <>
      <div className="overflow-hidden rounded-xl border border-solid border-slate-200 bg-white shadow-sm">
        {data.items.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="font-dm-sans text-base font-semibold text-navy">
              {hasActiveFilters ? "No services match your filters" : "No services found"}
            </p>
            <p className="mt-1 text-sm text-secondary">
              {hasActiveFilters
                ? "Try clearing your search or filter selections."
                : "Create a custom service from any of your seeded templates."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-secondary">
                <tr>
                  <th scope="col" className="px-5 py-3">Service</th>
                  <th scope="col" className="px-4 py-3">Template</th>
                  <th scope="col" className="px-4 py-3">Order</th>
                  <th scope="col" className="px-4 py-3">Type</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Updated</th>
                  <th scope="col" className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-slate-100 ${isLoading ? "opacity-60" : ""}`}>
                {data.items.map((item) => {
                  const statusBadge = STATUS_BADGE_MAP[item.status];
                  const liveHref = `/en/services/${item.slug}`;
                  const isConfirming = confirmDeleteId === item.id;
                  const heroUrl = item.heroImage?.secureUrl ?? null;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-solid border-slate-200 bg-slate-50">
                            {isPreviewableImageUrl(heroUrl) ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={heroUrl!}
                                alt={item.heroImage?.altText || item.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ImageIcon className="h-4 w-4 text-slate-300" aria-hidden="true" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/services/${item.id}`}
                              className="font-dm-sans font-bold text-navy hover:text-blue"
                            >
                              {item.title}
                            </Link>
                            <p className="mt-0.5 font-mono text-xs text-secondary">
                              /services/{item.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-md border border-solid border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-navy">
                          {item.template.name}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-navy">
                        {item.sortOrder}
                      </td>
                      <td className="px-4 py-3.5">
                        {item.isSystemService ? (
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
                              href={`/admin/services/${item.id}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-slate-50"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </Link>
                            {!item.isSystemService && (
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
          aria-label="Services pagination"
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
