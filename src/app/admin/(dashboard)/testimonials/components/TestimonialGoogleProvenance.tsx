"use client";

/**
 * @fileoverview Read-only provenance metadata card shown when editing an existing Google-synced testimonial.
 * Displays `source`, `externalId`, and `syncedAt` without exposing them as editable or submittable fields.
 */

import type { TestimonialDto } from "@/lib/validation/testimonials";
import { formatSyncTimestamp } from "./types";

export interface TestimonialGoogleProvenanceProps {
  testimonial: TestimonialDto;
}

export default function TestimonialGoogleProvenance({
  testimonial,
}: TestimonialGoogleProvenanceProps) {
  return (
    <section
      aria-label="Google Review Provenance"
      className="rounded-xl border border-solid border-blue/25 bg-blue/5 p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-dm-sans text-sm font-bold text-navy">
          Google Review Provenance (Read-Only)
        </h2>
        <span className="inline-flex rounded-full border border-solid border-blue/25 bg-white px-2.5 py-0.5 text-xs font-semibold text-blue">
          {testimonial.source}
        </span>
      </div>

      <p className="mb-4 text-xs text-secondary">
        Origin metadata is locked to prevent tampering. Editing content or
        moderation fields preserves these values on the server.
      </p>

      <dl className="grid gap-3 text-xs sm:grid-cols-3">
        <div className="rounded-lg border border-solid border-slate-200 bg-white px-3 py-2.5">
          <dt className="font-semibold text-secondary">Source</dt>
          <dd className="mt-1 font-mono font-semibold text-navy">
            {testimonial.source}
          </dd>
        </div>

        <div className="rounded-lg border border-solid border-slate-200 bg-white px-3 py-2.5">
          <dt className="font-semibold text-secondary">External ID</dt>
          <dd className="mt-1 break-all font-mono text-navy">
            {testimonial.externalId || "—"}
          </dd>
        </div>

        <div className="rounded-lg border border-solid border-slate-200 bg-white px-3 py-2.5">
          <dt className="font-semibold text-secondary">Last Synced At</dt>
          <dd className="mt-1 font-medium text-navy">
            {formatSyncTimestamp(testimonial.syncedAt)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
