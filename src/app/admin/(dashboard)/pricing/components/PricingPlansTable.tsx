"use client";

/**
 * @fileoverview Presentational table for `/admin/pricing`.
 * Displays sort order with Move Up/Down reorder controls (disabled when filters are active),
 * plan name, slug, badge pill, formatted monthly/yearly price & billing label, feature count,
 * interactive `isHighlighted` toggle, status badge, publish/unpublish, edit link, and delete confirmation.
 */

import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  deriveAnnualBillingLabel,
  formatPricingCents,
} from "@/lib/cms/pricing-format";
import type { PricingPlanDto } from "@/lib/validation/pricing";
import { STATUS_BADGE_MAP, type PricingListResponse } from "./types";

export interface PricingPlansTableProps {
  data: PricingListResponse;
  isLoading: boolean;
  hasActiveFilters: boolean;
  confirmDeleteId: string | null;
  deletingId: string | null;
  mutatingId: string | null;
  isReordering: boolean;
  onMovePlan: (index: number, direction: "up" | "down") => void;
  onToggleHighlighted: (item: PricingPlanDto) => void;
  onTogglePublishStatus: (item: PricingPlanDto) => void;
  onRequestDelete: (id: string | null) => void;
  onConfirmDelete: (item: PricingPlanDto) => void;
}

export default function PricingPlansTable({
  data,
  isLoading,
  hasActiveFilters,
  confirmDeleteId,
  deletingId,
  mutatingId,
  isReordering,
  onMovePlan,
  onToggleHighlighted,
  onTogglePublishStatus,
  onRequestDelete,
  onConfirmDelete,
}: PricingPlansTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-solid border-slate-200 bg-white shadow-sm">
      {data.items.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="font-dm-sans text-base font-semibold text-navy">
            {hasActiveFilters
              ? "No pricing plans match your filters"
              : "No pricing plans found"}
          </p>
          <p className="mt-1 text-sm text-secondary">
            {hasActiveFilters
              ? "Try clearing your search or filter selections."
              : "Create your first pricing tier to display on /pricing."}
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
                  Plan
                </th>
                <th scope="col" className="px-4 py-3">
                  Pricing
                </th>
                <th scope="col" className="px-4 py-3">
                  Features
                </th>
                <th scope="col" className="px-4 py-3">
                  Highlighted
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
              {data.items.map((item, index) => {
                const statusBadge = STATUS_BADGE_MAP[item.status];
                const isConfirming = confirmDeleteId === item.id;
                const isMutating = mutatingId === item.id;
                const monthlyFormatted =
                  item.priceDisplay?.trim() ||
                  formatPricingCents(
                    item.monthlyCents,
                    item.currency,
                    item.isStartingPrice
                  );
                const yearlyFormatted =
                  item.yearlyCents !== null
                    ? formatPricingCents(
                        item.yearlyCents,
                        item.currency,
                        item.isStartingPrice
                      )
                    : null;
                const annualLabel = deriveAnnualBillingLabel(item.billingLabel);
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
                          disabled={reorderDisabled || index === 0}
                          onClick={() => onMovePlan(index, "up")}
                          aria-label={`Move ${item.name} up`}
                          title={
                            hasActiveFilters
                              ? "Clear filters to reorder plans"
                              : "Move plan up"
                          }
                          className="rounded-md border border-solid border-slate-200 bg-white p-1 text-secondary transition-colors hover:bg-slate-100 hover:text-navy disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={
                            reorderDisabled || index === data.items.length - 1
                          }
                          onClick={() => onMovePlan(index, "down")}
                          aria-label={`Move ${item.name} down`}
                          title={
                            hasActiveFilters
                              ? "Clear filters to reorder plans"
                              : "Move plan down"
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

                    {/* Plan Name, Slug & Badge */}
                    <td className="px-4 py-3.5">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/admin/pricing/${item.id}`}
                            className="font-dm-sans font-bold text-navy hover:text-blue"
                          >
                            {item.name}
                          </Link>
                          {item.badge && (
                            <span className="inline-flex rounded-full border border-solid border-blue/20 bg-blue/10 px-2 py-0.5 text-[11px] font-semibold text-blue">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate font-mono text-xs text-secondary">
                          {item.slug} · {item.currency}
                        </p>
                      </div>
                    </td>

                    {/* Formatted Monthly & Optional Yearly Price */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="text-sm font-bold text-navy">
                        {monthlyFormatted}{" "}
                        <span className="text-xs font-normal text-secondary">
                          {item.billingLabel}
                        </span>
                      </div>
                      {yearlyFormatted !== null && (
                        <div className="mt-0.5 text-xs text-secondary">
                          {yearlyFormatted} {annualLabel}
                        </div>
                      )}
                    </td>

                    {/* Feature Count */}
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-navy">
                      {item.features.length}{" "}
                      {item.features.length === 1 ? "feature" : "features"}
                    </td>

                    {/* Highlighted Toggle */}
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={isMutating || isReordering}
                        onClick={() => onToggleHighlighted(item)}
                        aria-pressed={item.isHighlighted}
                        aria-label={
                          item.isHighlighted
                            ? `Remove highlight from ${item.name}`
                            : `Highlight ${item.name}`
                        }
                        className={`inline-flex items-center gap-1 rounded-full border border-solid px-2.5 py-0.5 text-xs font-semibold transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                          item.isHighlighted
                            ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                            : "border-slate-200 bg-white text-secondary hover:bg-slate-100 hover:text-navy"
                        }`}
                      >
                        <Sparkles
                          className={`h-3 w-3 ${item.isHighlighted ? "fill-amber-500 text-amber-500" : ""}`}
                          aria-hidden="true"
                        />
                        {item.isHighlighted ? "Highlighted" : "Standard"}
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
                            href={`/admin/pricing/${item.id}`}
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
                            aria-label={`Delete ${item.name}`}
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
  );
}
