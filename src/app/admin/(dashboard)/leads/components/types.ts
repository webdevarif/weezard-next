/**
 * @fileoverview Shared UI types, filter constants, status/source badge maps,
 * count helpers, and re-exported DTO serializers for `/admin/leads` and `/admin/leads/[id]`.
 */

import { leadSourceSchema, leadStatusSchema } from "@/lib/validation/cms";
import {
  DEFAULT_LEADS_PAGE_SIZE,
  toLeadDto,
  type LeadCountsDto,
  type LeadDto,
  type LeadRecordLike,
  type LeadSourceDto,
  type LeadStatusDto,
} from "@/lib/validation/leads";
import { formatAdminDate } from "../../pages/components/types";

export {
  DEFAULT_LEADS_PAGE_SIZE,
  formatAdminDate,
  toLeadDto,
  type LeadCountsDto,
  type LeadDto,
  type LeadRecordLike,
  type LeadSourceDto,
  type LeadStatusDto,
};

export const LEAD_SOURCES = leadSourceSchema.options;
export const LEAD_STATUSES = leadStatusSchema.options;

export const LEAD_NOTES_MAX_LENGTH = 4000;

export interface LeadsListResponse {
  items: LeadDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  counts: LeadCountsDto;
}

export type LeadStatusFilter = "ALL" | LeadStatusDto;
export type LeadSourceFilter = "ALL" | LeadSourceDto;

export const LEAD_STATUS_BADGE_MAP: Record<
  LeadStatusDto,
  { label: string; className: string }
> = {
  NEW: {
    label: "New",
    className: "border-blue/30 bg-blue/10 text-blue",
  },
  CONTACTED: {
    label: "Contacted",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  QUALIFIED: {
    label: "Qualified",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  ARCHIVED: {
    label: "Archived",
    className: "border-slate-200 bg-slate-100 text-slate-700",
  },
};

export const LEAD_SOURCE_BADGE_MAP: Record<
  LeadSourceDto,
  { label: string; className: string }
> = {
  CONTACT_FORM: {
    label: "Contact Form",
    className: "border-slate-200 bg-slate-50 text-navy",
  },
  CONSULTATION_MODAL: {
    label: "Consultation Modal",
    className: "border-indigo-200 bg-indigo-50 text-indigo-700",
  },
  BLOG_SIDEBAR: {
    label: "Blog Sidebar",
    className: "border-teal-200 bg-teal-50 text-teal-700",
  },
};

/**
 * Converts `prisma.lead.groupBy({ by: ["status"], _count: { _all: true } })` rows
 * into a complete `LeadCountsDto` summary object.
 */
export function buildLeadCounts(
  grouped: ReadonlyArray<{ status: LeadStatusDto; _count: { _all: number } }>
): LeadCountsDto {
  const counts: LeadCountsDto = {
    all: 0,
    NEW: 0,
    CONTACTED: 0,
    QUALIFIED: 0,
    ARCHIVED: 0,
  };

  for (const row of grouped) {
    const count = row._count?._all ?? 0;
    counts[row.status] = count;
    counts.all += count;
  }

  return counts;
}

/**
 * Formats an ISO timestamp with date and time for lead detail & notification metadata.
 */
export function formatLeadTimestamp(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
