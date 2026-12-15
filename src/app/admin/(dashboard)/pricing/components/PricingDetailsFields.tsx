"use client";

/**
 * @fileoverview Plan identity, CTA, highlight placement, ordering, and publish status fields for `/admin/pricing`.
 */

import { Sparkles } from "lucide-react";
import { isReservedPricingSlug } from "@/lib/cms/pricing-slugs";
import type { PublishStatusDto } from "@/lib/validation/pricing";
import type { PricingFieldErrors } from "./types";

export interface PricingDetailsFieldsProps {
  name: string;
  slug: string;
  badge: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  isHighlighted: boolean;
  sortOrderInput: string;
  status: PublishStatusDto;
  fieldErrors: PricingFieldErrors;
  onNameChange: (value: string) => void;
  onSlugChange: (value: string) => void;
  onBadgeChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onCtaLabelChange: (value: string) => void;
  onCtaHrefChange: (value: string) => void;
  onHighlightedChange: (value: boolean) => void;
  onSortOrderChange: (value: string) => void;
  onStatusChange: (value: PublishStatusDto) => void;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue";

export default function PricingDetailsFields({
  name,
  slug,
  badge,
  description,
  ctaLabel,
  ctaHref,
  isHighlighted,
  sortOrderInput,
  status,
  fieldErrors,
  onNameChange,
  onSlugChange,
  onBadgeChange,
  onDescriptionChange,
  onCtaLabelChange,
  onCtaHrefChange,
  onHighlightedChange,
  onSortOrderChange,
  onStatusChange,
}: PricingDetailsFieldsProps) {
  const normalizedSlug = slug.trim().toLowerCase();
  const showReservedSlugWarning =
    normalizedSlug.length > 0 && isReservedPricingSlug(normalizedSlug);

  return (
    <section
      aria-labelledby="pricing-details-heading"
      className="space-y-5 rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="pricing-details-heading"
            className="font-dm-sans text-base font-bold text-navy"
          >
            Plan Details &amp; Placement
          </h2>
          <p className="mt-0.5 text-xs text-secondary">
            Configure plan name, slug, badge, call to action link, highlight state, and display order.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-solid border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-100">
          <input
            type="checkbox"
            checked={isHighlighted}
            onChange={(e) => onHighlightedChange(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue focus:ring-blue"
          />
          <Sparkles
            className={`h-3.5 w-3.5 ${isHighlighted ? "fill-amber-500 text-amber-500" : "text-slate-400"}`}
            aria-hidden="true"
          />
          Highlighted Plan
        </label>
      </div>

      {/* Name & Slug */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="pricing-name"
              className="text-xs font-semibold text-navy"
            >
              Plan Name <span className="text-red-600">*</span>
            </label>
            <span className="text-[11px] text-secondary">
              {name.length}/100
            </span>
          </div>
          <input
            id="pricing-name"
            type="text"
            maxLength={100}
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="e.g. Growth"
            className={INPUT_CLASS}
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="pricing-slug"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Plan Slug <span className="text-red-600">*</span>
          </label>
          <input
            id="pricing-slug"
            type="text"
            maxLength={120}
            value={slug}
            onChange={(e) => onSlugChange(e.target.value)}
            placeholder="e.g. growth"
            className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 font-mono text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
          {showReservedSlugWarning ? (
            <p className="mt-1 text-xs text-red-600">
              Slug &ldquo;{normalizedSlug}&rdquo; is reserved and cannot be used for a pricing plan.
            </p>
          ) : fieldErrors.slug ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.slug}</p>
          ) : (
            <p className="mt-1 text-[11px] text-secondary">
              Used for card variant styling (<code className="font-mono">starter</code>,{" "}
              <code className="font-mono">growth</code>,{" "}
              <code className="font-mono">scale</code>) and unique plan identity.
            </p>
          )}
        </div>
      </div>

      {/* Badge, Status, Sort Order */}
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="pricing-badge"
              className="text-xs font-semibold text-navy"
            >
              Badge Pill
            </label>
            <span className="text-[11px] text-secondary">
              {badge.length}/60
            </span>
          </div>
          <input
            id="pricing-badge"
            type="text"
            maxLength={60}
            value={badge}
            onChange={(e) => onBadgeChange(e.target.value)}
            placeholder="e.g. Most Popular (optional)"
            className={INPUT_CLASS}
          />
          {fieldErrors.badge && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.badge}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="pricing-status"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Publish Status
          </label>
          <select
            id="pricing-status"
            value={status}
            onChange={(e) => onStatusChange(e.target.value as PublishStatusDto)}
            className={INPUT_CLASS}
          >
            <option value="DRAFT">Draft (hidden from public)</option>
            <option value="PUBLISHED">Published (live)</option>
            <option value="ARCHIVED">Archived (hidden)</option>
          </select>
          {fieldErrors.status && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.status}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="pricing-sort-order"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Sort Order <span className="text-red-600">*</span>
          </label>
          <input
            id="pricing-sort-order"
            type="number"
            min={0}
            step={1}
            value={sortOrderInput}
            onChange={(e) => onSortOrderChange(e.target.value)}
            className={INPUT_CLASS}
          />
          {fieldErrors.sortOrder && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.sortOrder}</p>
          )}
        </div>
      </div>

      {/* Description */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label
            htmlFor="pricing-description"
            className="text-xs font-semibold text-navy"
          >
            Plan Description <span className="text-red-600">*</span>
          </label>
          <span className="text-[11px] text-secondary">
            {description.length}/400
          </span>
        </div>
        <textarea
          id="pricing-description"
          rows={3}
          maxLength={400}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Concise summary shown beneath the plan title on pricing cards"
          className={INPUT_CLASS}
        />
        {fieldErrors.description && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.description}</p>
        )}
      </div>

      {/* CTA Label & Link */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="pricing-cta-label"
              className="text-xs font-semibold text-navy"
            >
              CTA Button Label <span className="text-red-600">*</span>
            </label>
            <span className="text-[11px] text-secondary">
              {ctaLabel.length}/80
            </span>
          </div>
          <input
            id="pricing-cta-label"
            type="text"
            maxLength={80}
            value={ctaLabel}
            onChange={(e) => onCtaLabelChange(e.target.value)}
            placeholder="e.g. Get Growth Package"
            className={INPUT_CLASS}
          />
          {fieldErrors.ctaLabel && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.ctaLabel}</p>
          )}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="pricing-cta-href"
              className="text-xs font-semibold text-navy"
            >
              CTA Button Link <span className="text-red-600">*</span>
            </label>
            <span className="text-[11px] text-secondary">
              {ctaHref.length}/200
            </span>
          </div>
          <input
            id="pricing-cta-href"
            type="text"
            maxLength={200}
            value={ctaHref}
            onChange={(e) => onCtaHrefChange(e.target.value)}
            placeholder="/contact-us or https://..."
            className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 font-mono text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
          {fieldErrors.ctaHref ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.ctaHref}</p>
          ) : (
            <p className="mt-1 text-[11px] text-secondary">
              Root-relative path (<code className="font-mono">/contact-us</code>),{" "}
              <code className="font-mono">#anchor</code>, or{" "}
              <code className="font-mono">https://</code> URL.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
