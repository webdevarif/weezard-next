"use client";

/**
 * @fileoverview Per-status summary tabs for `/admin/leads`.
 * Displays live lead counts across `All`, `NEW`, `CONTACTED`, `QUALIFIED`, and `ARCHIVED`,
 * highlighting unread `NEW` leads.
 */

import { LEAD_STATUSES, type LeadCountsDto, type LeadStatusFilter } from "./types";

export interface LeadStatusSummaryTabsProps {
  counts: LeadCountsDto;
  activeStatus: LeadStatusFilter;
  onSelectStatus: (status: LeadStatusFilter) => void;
}

const TAB_DEFINITIONS: ReadonlyArray<{
  value: LeadStatusFilter;
  label: string;
}> = [
  { value: "ALL", label: "All" },
  ...LEAD_STATUSES.map((status) => ({
    value: status,
    label:
      status === "NEW"
        ? "New"
        : status === "CONTACTED"
          ? "Contacted"
          : status === "QUALIFIED"
            ? "Qualified"
            : "Archived",
  })),
];

export default function LeadStatusSummaryTabs({
  counts,
  activeStatus,
  onSelectStatus,
}: LeadStatusSummaryTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter leads by status summary"
      className="flex flex-wrap items-center gap-2"
    >
      {TAB_DEFINITIONS.map((tab) => {
        const isActive = activeStatus === tab.value;
        const count = tab.value === "ALL" ? counts.all : counts[tab.value];
        const isUnreadNew = tab.value === "NEW" && count > 0;

        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectStatus(tab.value)}
            className={`inline-flex items-center gap-2 rounded-full border border-solid px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
              isActive
                ? "border-blue bg-blue text-white shadow-sm"
                : isUnreadNew
                  ? "border-blue/30 bg-blue/5 text-navy hover:bg-blue/10"
                  : "border-slate-200 bg-white text-secondary hover:border-slate-300 hover:text-navy"
            }`}
          >
            {isUnreadNew && !isActive && (
              <span
                className="h-2 w-2 rounded-full bg-blue"
                aria-hidden="true"
              />
            )}
            <span>{tab.label}</span>
            <span
              className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                isActive
                  ? "bg-white/20 text-white"
                  : isUnreadNew
                    ? "bg-blue text-white"
                    : "bg-slate-100 text-navy"
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
