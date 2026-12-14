"use client";

/**
 * @fileoverview Interactive lead detail and triage client for `/admin/leads/[id]`.
 * Displays full submission metadata (`mailto:`, `tel:`, company, source, interest, budget,
 * preferred contact time, message, `createdAt`, `updatedAt`, and `notifiedAt` email alert status),
 * supports updating `status` and internal `notes` (`maxLength={4000}`) via `PATCH /api/admin/leads/[id]`,
 * and supports confirmed deletion via `DELETE /api/admin/leads/[id]` with redirect to `/admin/leads`.
 */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MailCheck,
  MailX,
  Phone,
  Save,
  Trash2,
} from "lucide-react";
import { deleteLeadRequest, patchLeadRequest } from "./lead-requests";
import {
  LEAD_NOTES_MAX_LENGTH,
  LEAD_SOURCE_BADGE_MAP,
  LEAD_STATUSES,
  LEAD_STATUS_BADGE_MAP,
  formatLeadTimestamp,
  type LeadDto,
  type LeadStatusDto,
} from "./types";

export interface LeadDetailClientProps {
  initialLead: LeadDto;
}

export default function LeadDetailClient({
  initialLead,
}: LeadDetailClientProps) {
  const router = useRouter();
  const [lead, setLead] = useState<LeadDto>(initialLead);
  const [status, setStatus] = useState<LeadStatusDto>(initialLead.status);
  const [notes, setNotes] = useState<string>(initialLead.notes ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const isDirty = status !== lead.status || notes !== (lead.notes ?? "");
  const statusBadge = LEAD_STATUS_BADGE_MAP[status];
  const sourceBadge = LEAD_SOURCE_BADGE_MAP[lead.source];

  async function handleSave() {
    setErrorMessage(null);
    setStatusMessage(null);

    if (notes.trim().length > LEAD_NOTES_MAX_LENGTH) {
      setErrorMessage(
        `Notes must be ${LEAD_NOTES_MAX_LENGTH} characters or fewer.`
      );
      return;
    }

    setIsSaving(true);
    try {
      const normalizedNotes = notes.trim().length === 0 ? null : notes.trim();
      const updated = await patchLeadRequest(lead.id, {
        status,
        notes: normalizedNotes,
      });

      setLead(updated);
      setStatus(updated.status);
      setNotes(updated.notes ?? "");
      setStatusMessage("Lead changes saved.");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to save lead changes."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await deleteLeadRequest(lead.id);
      router.push("/admin/leads");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to delete lead."
      );
      setIsDeleting(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleSave();
      }}
      className="space-y-6 pb-12"
      noValidate
    >
      {/* Top Action Header */}
      <div className="sticky top-[4.75rem] z-20 flex flex-col gap-4 rounded-xl border border-solid border-slate-200 bg-white/95 p-5 shadow-md backdrop-blur-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Leads Inbox
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-dm-sans text-2xl font-bold tracking-tight text-navy">
              {lead.name}
            </h1>
            <span
              className={`inline-flex rounded-full border border-solid px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
            >
              {statusBadge.label}
            </span>
            <span
              className={`inline-flex rounded-full border border-solid px-2.5 py-0.5 text-xs font-semibold ${sourceBadge.className}`}
            >
              {sourceBadge.label}
            </span>
            {isDirty && (
              <span className="inline-flex rounded-full border border-solid border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                Unsaved changes
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/leads"
            className="rounded-lg border border-solid border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
          >
            Back
          </Link>
          <button
            type="submit"
            disabled={isSaving || isDeleting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue/90 disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-solid border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-solid border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Column: Inquiry Message & Triage Editor */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-dm-sans text-base font-bold text-navy">
              Inquiry Message
            </h2>
            <div className="mt-3 grid gap-3 rounded-lg border border-solid border-slate-100 bg-slate-50/70 p-3.5 sm:grid-cols-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-secondary">
                  Service Interest
                </p>
                <p className="mt-0.5 text-xs font-medium text-navy">
                  {lead.serviceInterest || "Not specified"}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-secondary">
                  Budget Range
                </p>
                <p className="mt-0.5 text-xs font-medium text-navy">
                  {lead.budgetRange || "Not specified"}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-secondary">
                  Preferred Contact Time
                </p>
                <p className="mt-0.5 text-xs font-medium text-navy">
                  {lead.preferredContactTime || "Not specified"}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-solid border-slate-200 bg-white p-4">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-navy">
                {lead.message}
              </p>
            </div>
          </section>

          <section className="rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="font-dm-sans text-base font-bold text-navy">
                Lead Triage & Internal Notes
              </h2>
              <p className="text-xs text-secondary">
                Update follow-up status and keep private team notes on outreach
                or qualification.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="lead-detail-status"
                  className="mb-1.5 block text-xs font-semibold text-navy"
                >
                  Lead Status
                </label>
                <select
                  id="lead-detail-status"
                  value={status}
                  disabled={isSaving || isDeleting}
                  onChange={(e) => {
                    setStatus(e.target.value as LeadStatusDto);
                    setStatusMessage(null);
                  }}
                  className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue sm:max-w-xs"
                >
                  {LEAD_STATUSES.map((statusOption) => (
                    <option key={statusOption} value={statusOption}>
                      {LEAD_STATUS_BADGE_MAP[statusOption].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="lead-detail-notes"
                    className="block text-xs font-semibold text-navy"
                  >
                    Internal Notes
                  </label>
                  <span className="text-[11px] font-medium text-secondary">
                    {notes.length} / {LEAD_NOTES_MAX_LENGTH}
                  </span>
                </div>
                <textarea
                  id="lead-detail-notes"
                  rows={6}
                  maxLength={LEAD_NOTES_MAX_LENGTH}
                  value={notes}
                  disabled={isSaving || isDeleting}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    setStatusMessage(null);
                  }}
                  placeholder="Add private outreach notes, call summaries, or next steps..."
                  className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar Column: Contact Info, Delivery Metadata, Delete */}
        <div className="space-y-6">
          <section className="rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-dm-sans text-base font-bold text-navy">
              Contact Information
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs font-semibold text-secondary">Email</dt>
                <dd className="mt-0.5">
                  <a
                    href={`mailto:${lead.email}`}
                    className="inline-flex items-center gap-1.5 font-medium text-blue hover:underline break-all"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {lead.email}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold text-secondary">Phone</dt>
                <dd className="mt-0.5">
                  {lead.phone ? (
                    <a
                      href={`tel:${lead.phone}`}
                      className="inline-flex items-center gap-1.5 font-medium text-blue hover:underline"
                    >
                      <Phone
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      {lead.phone}
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400">Not provided</span>
                  )}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold text-secondary">
                  Company
                </dt>
                <dd className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-navy">
                  <Building2
                    className="h-3.5 w-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>{lead.company || "Not provided"}</span>
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-dm-sans text-base font-bold text-navy">
              Submission & Notification
            </h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div>
                <dt className="font-semibold text-secondary">Source</dt>
                <dd className="mt-1">
                  <span
                    className={`inline-flex rounded-full border border-solid px-2.5 py-0.5 text-xs font-semibold ${sourceBadge.className}`}
                  >
                    {sourceBadge.label}
                  </span>
                </dd>
              </div>

              <div>
                <dt className="font-semibold text-secondary">
                  Email Notification
                </dt>
                <dd className="mt-1">
                  {lead.notifiedAt ? (
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1 rounded-full border border-solid border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        <MailCheck
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Notified
                      </span>
                      <p className="text-secondary">
                        Sent {formatLeadTimestamp(lead.notifiedAt)}
                      </p>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-solid border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                      <MailX className="h-3.5 w-3.5" aria-hidden="true" />
                      Not sent
                    </span>
                  )}
                </dd>
              </div>

              <div>
                <dt className="font-semibold text-secondary">Submitted At</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-navy">
                  <Clock
                    className="h-3.5 w-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>{formatLeadTimestamp(lead.createdAt)}</span>
                </dd>
              </div>

              <div>
                <dt className="font-semibold text-secondary">Last Updated</dt>
                <dd className="mt-0.5 font-medium text-navy">
                  {formatLeadTimestamp(lead.updatedAt)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-solid border-red-200 bg-red-50/40 p-5">
            <h2 className="font-dm-sans text-sm font-bold text-red-900">
              Delete Lead
            </h2>
            <p className="mt-1 text-xs text-red-700">
              Permanently removes this inquiry and its internal notes from the
              database.
            </p>
            <div className="mt-4">
              {!confirmDelete ? (
                <button
                  type="button"
                  disabled={isSaving || isDeleting}
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete Lead
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => void handleDelete()}
                    className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                  >
                    {isDeleting ? "Deleting..." : "Confirm Delete"}
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-lg border border-solid border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </form>
  );
}
