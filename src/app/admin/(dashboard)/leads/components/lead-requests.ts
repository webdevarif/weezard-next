/**
 * @fileoverview Typed client fetch helpers for `/api/admin/leads` and `/api/admin/leads/[id]`.
 */

import type {
  LeadDto,
  LeadSourceFilter,
  LeadStatusDto,
  LeadStatusFilter,
  LeadsListResponse,
} from "./types";

export interface FetchLeadsParams {
  page: number;
  pageSize: number;
  q?: string;
  status?: LeadStatusFilter;
  source?: LeadSourceFilter;
  signal?: AbortSignal;
}

/**
 * Fetches a paginated, filtered page of leads plus global status summary counts.
 */
export async function fetchLeadsRequest({
  page,
  pageSize,
  q,
  status,
  source,
  signal,
}: FetchLeadsParams): Promise<LeadsListResponse> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });

  if (q) params.set("q", q);
  if (status && status !== "ALL") params.set("status", status);
  if (source && source !== "ALL") params.set("source", source);

  const response = await fetch(`/api/admin/leads?${params.toString()}`, {
    signal,
  });

  const json = (await response.json().catch(() => ({}))) as
    | (LeadsListResponse & { error?: string })
    | undefined;

  if (!response.ok || !json || !Array.isArray(json.items)) {
    throw new Error(json?.error || "Failed to load leads.");
  }

  return json;
}

export interface PatchLeadPayload {
  status?: LeadStatusDto;
  notes?: string | null;
}

/**
 * Updates lead `status` and/or internal `notes` via `PATCH /api/admin/leads/[id]`.
 */
export async function patchLeadRequest(
  leadId: string,
  payload: PatchLeadPayload
): Promise<LeadDto> {
  const response = await fetch(`/api/admin/leads/${leadId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const json = (await response.json().catch(() => ({}))) as {
    item?: LeadDto;
    error?: string;
  };

  if (!response.ok || !json.item) {
    throw new Error(json.error || "Failed to update lead.");
  }

  return json.item;
}

/**
 * Permanently deletes a lead via `DELETE /api/admin/leads/[id]`.
 */
export async function deleteLeadRequest(leadId: string): Promise<void> {
  const response = await fetch(`/api/admin/leads/${leadId}`, {
    method: "DELETE",
  });

  const json = (await response.json().catch(() => ({}))) as {
    deleted?: boolean;
    error?: string;
  };

  if (!response.ok || !json.deleted) {
    throw new Error(json.error || "Failed to delete lead.");
  }
}
