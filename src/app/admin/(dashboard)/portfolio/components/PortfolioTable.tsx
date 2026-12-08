"use client";

/**
 * @fileoverview Presentational table and pagination controls for `/admin/portfolio`.
 * Displays sort order with Move Up/Down reorder controls (disabled when filters are active),
 * thumbnail (`SafeMediaImage` or clean placeholder), title/slug, client name, category badge,
 * gallery count, interactive `isFeatured` toggle, status badge, live view link, publish/unpublish,
 * edit link, and inline delete confirmation.
 */

import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import type { PortfolioItemSummaryDto } from "@/lib/validation/portfolio";
import {
  isPreviewableImageUrl,
  STATUS_BADGE_MAP,
  type PortfolioListResponse,
} from "./types";

export interface PortfolioTableProps {
  data: PortfolioListResponse;
  page: number;
  isLoading: boolean;
  hasActiveFilters: boolean;
  confirmDeleteId: string | null;
  deletingId: string | null;
  mutatingId: string | null;
  isReordering: boolean;
  onPageChange: (nextPage: number) => void;
  onMoveItem: (itemId: string, direction: "up" | "down") => void;
  onToggleFeatured: (item: PortfolioItemSummaryDto) => void;
  onTogglePublishStatus: (item: PortfolioItemSummaryDto) => void;
  onRequestDelete: (id: string | null) => void;
  onConfirmDelete: (item: PortfolioItemSummaryDto) => void;
}

export default function PortfolioTable({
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
  onTogglePublishStatus,
  onRequestDelete,
  onConfirmDelete,
}: PortfolioTableProps) {
  return (
    <>
      <div className="overflow-hidden rounded-xl border border-solid border-slate-200 bg-white shadow-sm">
        {data.items.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="font-dm-sans text-base font-semibold text-navy">
              {hasActiveFilters
                ? "No portfolio projects match your filters"
                : "No portfolio projects found"}
            </p>
            <p className="mt-1 text-sm text-secondary">
              {hasActiveFilters
                ? "Try clearing your search or filter selections."
                : "Create your first case study to showcase on /portfolio."}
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
                    Project
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Client
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Gallery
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
                  const statusBadge = STATUS_BADGE_MAP[item.status];
                  const liveHref = `/en/portfolio/${item.slug}`;
                  const isConfirming = confirmDeleteId === item.id;
                  const isMutating = mutatingId === item.id;
                  const hasValidThumbnail =
                    Boolean(item.thumbnail) &&
                    isPreviewableImageUrl(item.thumbnail?.secureUrl);

                  // Resolve global index from full ordered IDs for accurate cross-page Move Up/Down bounds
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
                            aria-label={`Move ${item.title} up`}
                            title={
                              hasActiveFilters
                                ? "Clear filters to reorder projects"
                                : "Move project up"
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
                            aria-label={`Move ${item.title} down`}
                            title={
                              hasActiveFilters
                                ? "Clear filters to reorder projects"
                                : "Move project down"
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

                      {/* Thumbnail, Title & Slug */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-solid border-slate-200 bg-slate-50">
                            {hasValidThumbnail && item.thumbnail ? (
                              <SafeMediaImage
                                asset={item.thumbnail}
                                alt={item.thumbnail.altText || item.title}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            ) : (
                              <ImageIcon
                                className="h-4 w-4 text-slate-300"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/portfolio/${item.id}`}
                              className="line-clamp-1 font-dm-sans font-bold text-navy hover:text-blue"
                            >
                              {item.title}
                            </Link>
                            <p className="mt-0.5 truncate font-mono text-xs text-secondary">
                              /portfolio/{item.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Client Name */}
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-navy">
                        {item.clientName}
                      </td>

                      {/* Category */}
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-md border border-solid border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-navy">
                          {item.category}
                        </span>
                      </td>

                      {/* Gallery Count */}
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-navy">
                        {item.galleryCount}{" "}
                        {item.galleryCount === 1 ? "image" : "images"}
                      </td>

                      {/* Featured Toggle */}
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          disabled={isMutating || isReordering}
                          onClick={() => onToggleFeatured(item)}
                          aria-pressed={item.isFeatured}
                          aria-label={
                            item.isFeatured
                              ? `Remove featured status from ${item.title}`
                              : `Mark ${item.title} as featured`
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

                      {/* Publish Status */}
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border border-solid px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
                        >
                          {statusBadge.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3.5 text-right">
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
                          <div className="inline-flex items-center justify-end gap-2">
                            {item.status === "PUBLISHED" && (
                              <a
                                href={liveHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`View ${item.title} live`}
                                className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-secondary transition-colors hover:bg-slate-100 hover:text-navy"
                              >
                                <ExternalLink
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                View
                              </a>
                            )}

                            <button
                              type="button"
                              disabled={isMutating || isReordering}
                              onClick={() => onTogglePublishStatus(item)}
                              className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-slate-50 disabled:opacity-60"
                            >
                              {isMutating && (
                                <Loader2
                                  className="h-3 w-3 animate-spin"
                                  aria-hidden="true"
                                />
                              )}
                              {item.status === "PUBLISHED"
                                ? "Unpublish"
                                : "Publish"}
                            </button>

                            <Link
                              href={`/admin/portfolio/${item.id}`}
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
                              aria-label={`Delete ${item.title}`}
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
          aria-label="Portfolio pagination"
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
