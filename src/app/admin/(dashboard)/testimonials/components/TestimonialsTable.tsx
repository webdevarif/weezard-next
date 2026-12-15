"use client";

/**
 * @fileoverview Presentational table and pagination controls for `/admin/testimonials`.
 * Displays sort order with cross-page Move Up/Down reorder controls (disabled when filters are active),
 * reviewer avatar (`AuthorAvatar`), author name/role/company, source & category badges, star rating,
 * quote snippet, `isFeatured` toggle, status badge, quick moderation buttons (Approve/Hide/Pending),
 * edit link, and inline delete confirmation.
 */

import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import type {
  TestimonialDto,
  TestimonialStatusDto,
} from "@/lib/validation/testimonials";
import AuthorAvatar from "./AuthorAvatar";
import {
  TESTIMONIAL_SOURCE_BADGE_MAP,
  TESTIMONIAL_STATUS_BADGE_MAP,
  type TestimonialsListResponse,
} from "./types";

export interface TestimonialsTableProps {
  data: TestimonialsListResponse;
  page: number;
  isLoading: boolean;
  hasActiveFilters: boolean;
  confirmDeleteId: string | null;
  deletingId: string | null;
  mutatingId: string | null;
  isReordering: boolean;
  onPageChange: (nextPage: number) => void;
  onMoveItem: (itemId: string, direction: "up" | "down") => void;
  onToggleFeatured: (item: TestimonialDto) => void;
  onChangeStatus: (item: TestimonialDto, nextStatus: TestimonialStatusDto) => void;
  onRequestDelete: (id: string | null) => void;
  onConfirmDelete: (item: TestimonialDto) => void;
}

export default function TestimonialsTable({
  data,
  page,
  isLoading,
  hasActiveFilters,
  confirmDeleteId,
  deletingId,
  mutatingId,
  isReordering,
  onPageChange,
  onMoveItem,
  onToggleFeatured,
  onChangeStatus,
  onRequestDelete,
  onConfirmDelete,
}: TestimonialsTableProps) {
  return (
    <>
      <div className="overflow-hidden rounded-xl border border-solid border-slate-200 bg-white shadow-sm">
        {data.items.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="font-dm-sans text-base font-semibold text-navy">
              {hasActiveFilters
                ? "No testimonials match your filters"
                : "No testimonials found"}
            </p>
            <p className="mt-1 text-sm text-secondary">
              {hasActiveFilters
                ? "Try clearing your search or filter selections."
                : "Add a manual testimonial or sync live Google reviews to get started."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-secondary">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Order
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Author
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Source
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Rating
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Quote
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Featured
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody
                className={`divide-y divide-slate-100 ${isLoading ? "opacity-60" : ""}`}
              >
                {data.items.map((item, rowIndex) => {
                  const statusBadge = TESTIMONIAL_STATUS_BADGE_MAP[item.status];
                  const sourceBadge = TESTIMONIAL_SOURCE_BADGE_MAP[item.source];
                  const isConfirming = confirmDeleteId === item.id;
                  const isMutating = mutatingId === item.id;

                  const globalIdx = data.allOrderedIds.indexOf(item.id);
                  const effectiveIdx =
                    globalIdx >= 0
                      ? globalIdx
                      : (page - 1) * data.pageSize + rowIndex;
                  const totalOrdered =
                    data.allOrderedIds.length > 0
                      ? data.allOrderedIds.length
                      : data.total;
                  const reorderDisabled =
                    hasActiveFilters || isReordering || isLoading;

                  const roleCompany = [item.authorRole, item.companyName]
                    .filter((part): part is string => Boolean(part && part.trim()))
                    .join(" · ");

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      {/* Order & Reorder Controls */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-solid border-slate-200 bg-slate-50 px-1.5 font-mono text-xs font-semibold text-navy">
                            {item.sortOrder}
                          </span>
                          <button
                            type="button"
                            disabled={reorderDisabled || effectiveIdx <= 0}
                            onClick={() => onMoveItem(item.id, "up")}
                            aria-label={`Move ${item.authorName} up`}
                            title={
                              hasActiveFilters
                                ? "Clear filters to reorder testimonials"
                                : "Move testimonial up"
                            }
                            className="rounded-md border border-solid border-slate-200 bg-white p-1 text-secondary transition-colors hover:bg-slate-100 hover:text-navy disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={
                              reorderDisabled || effectiveIdx >= totalOrdered - 1
                            }
                            onClick={() => onMoveItem(item.id, "down")}
                            aria-label={`Move ${item.authorName} down`}
                            title={
                              hasActiveFilters
                                ? "Clear filters to reorder testimonials"
                                : "Move testimonial down"
                            }
                            className="rounded-md border border-solid border-slate-200 bg-white p-1 text-secondary transition-colors hover:bg-slate-100 hover:text-navy disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ArrowDown
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      </td>

                      {/* Author & Role/Company */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <AuthorAvatar
                            authorName={item.authorName}
                            avatarUrl={item.authorAvatarUrl}
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/admin/testimonials/${item.id}`}
                              className="line-clamp-1 font-dm-sans font-bold text-navy hover:text-blue"
                            >
                              {item.authorName}
                            </Link>
                            <p className="mt-0.5 truncate text-xs text-secondary">
                              {roleCompany || "Client"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Source */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full border border-solid px-2.5 py-0.5 text-xs font-semibold ${sourceBadge.className}`}
                        >
                          {sourceBadge.label}
                        </span>
                      </td>

                      {/* Category */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex rounded-md border border-solid border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-navy">
                          {item.category}
                        </span>
                      </td>

                      {/* Rating */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy">
                          <Star
                            className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                            aria-hidden="true"
                          />
                          {item.rating.toFixed(1)}
                        </span>
                      </td>

                      {/* Quote Snippet */}
                      <td className="max-w-xs px-4 py-3.5">
                        <p className="line-clamp-2 text-xs text-secondary">
                          {item.quote}
                        </p>
                      </td>

                      {/* Featured Toggle */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={isMutating || isReordering}
                          onClick={() => onToggleFeatured(item)}
                          aria-pressed={item.isFeatured}
                          aria-label={
                            item.isFeatured
                              ? `Remove featured status from ${item.authorName}`
                              : `Mark ${item.authorName} as featured`
                          }
                          className={`inline-flex items-center gap-1 rounded-full border border-solid px-2.5 py-0.5 text-xs font-semibold transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                            item.isFeatured
                              ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                              : "border-slate-200 bg-white text-secondary hover:bg-slate-100 hover:text-navy"
                          }`}
                        >
                          <Star
                            className={`h-3 w-3 ${item.isFeatured ? "fill-amber-500 text-amber-500" : ""}`}
                            aria-hidden="true"
                          />
                          {item.isFeatured ? "Featured" : "Standard"}
                        </button>
                      </td>

                      {/* Moderation Status */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full border border-solid px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
                        >
                          {statusBadge.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={deletingId === item.id}
                              onClick={() => onConfirmDelete(item)}
                              className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                            >
                              {deletingId === item.id
                                ? "Deleting..."
                                : "Confirm"}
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
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {item.status !== "APPROVED" && (
                              <button
                                type="button"
                                disabled={isMutating || isReordering}
                                onClick={() => onChangeStatus(item, "APPROVED")}
                                aria-label={`Approve ${item.authorName}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-solid border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-60"
                              >
                                {isMutating && (
                                  <Loader2
                                    className="h-3 w-3 animate-spin"
                                    aria-hidden="true"
                                  />
                                )}
                                Approve
                              </button>
                            )}

                            {item.status !== "HIDDEN" && (
                              <button
                                type="button"
                                disabled={isMutating || isReordering}
                                onClick={() => onChangeStatus(item, "HIDDEN")}
                                aria-label={`Hide ${item.authorName}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-slate-50 disabled:opacity-60"
                              >
                                {isMutating && (
                                  <Loader2
                                    className="h-3 w-3 animate-spin"
                                    aria-hidden="true"
                                  />
                                )}
                                Hide
                              </button>
                            )}

                            {item.status !== "PENDING" && (
                              <button
                                type="button"
                                disabled={isMutating || isReordering}
                                onClick={() => onChangeStatus(item, "PENDING")}
                                aria-label={`Mark ${item.authorName} pending`}
                                className="inline-flex items-center gap-1 rounded-lg border border-solid border-amber-200 bg-amber-50/70 px-2.5 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-60"
                              >
                                Pending
                              </button>
                            )}

                            <Link
                              href={`/admin/testimonials/${item.id}`}
                              aria-label={`Edit ${item.authorName}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-slate-50"
                            >
                              <Pencil
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Edit
                            </Link>

                            <button
                              type="button"
                              onClick={() => onRequestDelete(item.id)}
                              aria-label={`Delete ${item.authorName}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-solid border-red-200 bg-red-50/70 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
                            >
                              <Trash2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Delete
                            </button>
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
          aria-label="Testimonials pagination"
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
