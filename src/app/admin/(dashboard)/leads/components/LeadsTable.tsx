"use client";

/**
 * @fileoverview Presentational table and pagination controls for `/admin/leads`.
 * Displays unread `NEW` indicator, contact info, source badge, inquiry interest/budget/preferred time,
 * message snippet, email notification status (`Notified` vs `Not sent`), quick status change control,
 * View link to `/admin/leads/[id]`, and inline delete confirmation.
 */

import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  MailCheck,
  MailX,
  Trash2,
} from "lucide-react";
import {
  LEAD_SOURCE_BADGE_MAP,
  LEAD_STATUSES,
  LEAD_STATUS_BADGE_MAP,
  formatAdminDate,
  formatLeadTimestamp,
  type LeadDto,
  type LeadStatusDto,
  type LeadsListResponse,
} from "./types";

export interface LeadsTableProps {
  data: LeadsListResponse;
  page: number;
  isLoading: boolean;
  hasActiveFilters: boolean;
  confirmDeleteId: string | null;
  deletingId: string | null;
  mutatingId: string | null;
  onPageChange: (nextPage: number) => void;
  onChangeStatus: (item: LeadDto, nextStatus: LeadStatusDto) => void;
  onRequestDelete: (id: string | null) => void;
  onConfirmDelete: (item: LeadDto) => void;
}

export default function LeadsTable({
  data,
  page,
  isLoading,
  hasActiveFilters,
  confirmDeleteId,
  deletingId,
  mutatingId,
  onPageChange,
  onChangeStatus,
  onRequestDelete,
  onConfirmDelete,
}: LeadsTableProps) {
  return (
    <>
      <div className="overflow-hidden rounded-xl border border-solid border-slate-200 bg-white shadow-sm">
        {data.items.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="font-dm-sans text-base font-semibold text-navy">
              {hasActiveFilters
                ? "No leads match your filters"
                : "No leads received yet"}
            </p>
            <p className="mt-1 text-sm text-secondary">
              {hasActiveFilters
                ? "Try clearing your search or filter selections."
                : "Incoming contact form, consultation modal, and blog sidebar submissions will appear here."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-secondary">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Contact
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Source
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Inquiry Details
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Message
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Email Alert
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Received
                  </th>
                  <th scope="col" className="px-5 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody
                className={`divide-y divide-slate-100 ${isLoading ? "opacity-60" : ""}`}
              >
                {data.items.map((item) => {
                  const sourceBadge = LEAD_SOURCE_BADGE_MAP[item.source];
                  const statusBadge = LEAD_STATUS_BADGE_MAP[item.status];
                  const isNew = item.status === "NEW";
                  const isConfirming = confirmDeleteId === item.id;
                  const isMutating = mutatingId === item.id;

                  const inquiryDetails = [
                    item.serviceInterest,
                    item.budgetRange,
                    item.preferredContactTime,
                  ].filter((part): part is string => Boolean(part && part.trim()));

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/70 ${isNew ? "bg-blue/[0.03]" : ""}`}
                    >
                      {/* Contact & Unread Indicator */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-start gap-2.5">
                          <span
                            title={isNew ? "Unread new lead" : undefined}
                            aria-label={isNew ? "Unread new lead" : undefined}
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                              isNew ? "bg-blue" : "bg-transparent"
                            }`}
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/admin/leads/${item.id}`}
                              className={`line-clamp-1 font-dm-sans hover:text-blue ${
                                isNew
                                  ? "font-bold text-navy"
                                  : "font-semibold text-navy"
                              }`}
                            >
                              {item.name}
                            </Link>
                            <p className="mt-0.5 truncate text-xs text-secondary">
                              {item.email}
                            </p>
                            {item.company && (
                              <p className="truncate text-xs font-medium text-slate-500">
                                {item.company}
                              </p>
                            )}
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

                      {/* Interest / Budget / Preferred Time */}
                      <td className="max-w-[200px] px-4 py-3.5">
                        {inquiryDetails.length > 0 ? (
                          <div className="space-y-0.5 text-xs text-navy">
                            {item.serviceInterest && (
                              <p className="truncate font-medium">
                                {item.serviceInterest}
                              </p>
                            )}
                            {item.budgetRange && (
                              <p className="truncate text-secondary">
                                Budget: {item.budgetRange}
                              </p>
                            )}
                            {item.preferredContactTime && (
                              <p className="truncate text-secondary">
                                Time: {item.preferredContactTime}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            General inquiry
                          </span>
                        )}
                      </td>

                      {/* Message Snippet */}
                      <td className="max-w-xs px-4 py-3.5">
                        <p className="line-clamp-2 text-xs text-secondary">
                          {item.message}
                        </p>
                      </td>

                      {/* Notification Delivery Badge */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {item.notifiedAt ? (
                          <span
                            title={`Notified on ${formatLeadTimestamp(item.notifiedAt)}`}
                            className="inline-flex items-center gap-1 rounded-full border border-solid border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700"
                          >
                            <MailCheck
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Notified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-solid border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                            <MailX
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Not sent
                          </span>
                        )}
                      </td>

                      {/* Quick Status Control */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <select
                            aria-label={`Change status for ${item.name}`}
                            value={item.status}
                            disabled={isMutating || deletingId === item.id}
                            onChange={(e) =>
                              onChangeStatus(
                                item,
                                e.target.value as LeadStatusDto
                              )
                            }
                            className={`rounded-lg border border-solid px-2.5 py-1 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue disabled:opacity-60 ${statusBadge.className}`}
                          >
                            {LEAD_STATUSES.map((statusOption) => (
                              <option
                                key={statusOption}
                                value={statusOption}
                                className="bg-white text-navy"
                              >
                                {LEAD_STATUS_BADGE_MAP[statusOption].label}
                              </option>
                            ))}
                          </select>
                          {isMutating && (
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin text-blue"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </td>

                      {/* Created Date */}
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-secondary">
                        {formatAdminDate(item.createdAt)}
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
                            <Link
                              href={`/admin/leads/${item.id}`}
                              aria-label={`View ${item.name}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-slate-50"
                            >
                              <Eye
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              View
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

      {data.totalPages > 1 && (
        <nav
          aria-label="Leads pagination"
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
