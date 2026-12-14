"use client";

/**
 * @fileoverview Core service metadata fields (`title`, `slug`, `shortDescription`, `sortOrder`, `status`)
 * plus composed `ServiceHeroSeoFields`.
 */

import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { isReservedServiceSlug } from "@/lib/cms/service-slugs";
import type {
  PublishStatusDto,
  ServiceHeroImageDto,
} from "@/lib/validation/services";
import {
  ServiceDeleteDangerZone,
  ServiceHeroSeoFields,
} from "./ServiceHeroSeoFields";

export { ServiceDeleteDangerZone };

export interface ServiceDetailsFieldsProps {
  title: string;
  slug: string;
  shortDescription: string;
  status: PublishStatusDto;
  sortOrder: number;
  heroImage: ServiceHeroImageDto | null;
  seoTitle: string;
  seoDescription: string;
  isSystemService: boolean;
  fieldErrors: Record<string, string>;
  onTitleChange: (nextTitle: string) => void;
  onSlugChange: (nextSlug: string) => void;
  onShortDescriptionChange: (nextDesc: string) => void;
  onStatusChange: (nextStatus: PublishStatusDto) => void;
  onSortOrderChange: (nextOrder: number) => void;
  onPickHeroImage: () => void;
  onClearHeroImage: () => void;
  onSeoChange: (field: "seoTitle" | "seoDescription", value: string) => void;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue";

export function ServiceDetailsFields({
  title,
  slug,
  shortDescription,
  status,
  sortOrder,
  heroImage,
  seoTitle,
  seoDescription,
  isSystemService,
  fieldErrors,
  onTitleChange,
  onSlugChange,
  onShortDescriptionChange,
  onStatusChange,
  onSortOrderChange,
  onPickHeroImage,
  onClearHeroImage,
  onSeoChange,
}: ServiceDetailsFieldsProps) {
  const normalizedSlug = slug.trim().toLowerCase();
  const showReservedSlugWarning =
    !isSystemService &&
    normalizedSlug.length > 0 &&
    isReservedServiceSlug(normalizedSlug);

  const [sortOrderInput, setSortOrderInput] = useState<string>(() =>
    String(Number.isFinite(sortOrder) ? sortOrder : 0)
  );

  useEffect(() => {
    const normalized = Number.isFinite(sortOrder)
      ? Math.max(0, Math.trunc(sortOrder))
      : 0;
    setSortOrderInput((prev) => {
      if (prev.trim() === "" && normalized === 0) {
        return prev;
      }
      const prevParsed = Number(prev);
      if (
        prev.trim() !== "" &&
        Number.isFinite(prevParsed) &&
        Math.max(0, Math.trunc(prevParsed)) === normalized
      ) {
        return prev;
      }
      return String(normalized);
    });
  }, [sortOrder]);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-dm-sans text-base font-bold text-navy">
          Service Details
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="service-title" className="mb-1 block text-xs font-semibold text-navy">
              Service Title <span className="text-red-600">*</span>
            </label>
            <input
              id="service-title"
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="e.g. Technical SEO Audit"
              className={INPUT_CLASS}
            />
            {fieldErrors.title && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.title}</p>
            )}
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="service-slug" className="text-xs font-semibold text-navy">
                URL Slug <span className="text-red-600">*</span>
              </label>
              {isSystemService && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Locked
                </span>
              )}
            </div>
            <input
              id="service-slug"
              type="text"
              value={slug}
              disabled={isSystemService}
              onChange={(e) => onSlugChange(e.target.value)}
              placeholder="e.g. technical-seo-audit"
              className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 font-mono text-sm text-navy placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            />
            {isSystemService ? (
              <p className="mt-1 text-[11px] text-secondary">
                Core system service URLs cannot be renamed or deleted.
              </p>
            ) : showReservedSlugWarning ? (
              <p className="mt-1 text-xs text-red-600">
                Slug &ldquo;{normalizedSlug}&rdquo; is reserved and cannot be used for a custom service.
              </p>
            ) : fieldErrors.slug ? (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.slug}</p>
            ) : (
              <p className="mt-1 text-[11px] text-secondary">
                Live path: <code className="font-mono">/en/services/{normalizedSlug || "..."}</code>
              </p>
            )}
          </div>

          <div>
            <label htmlFor="service-status" className="mb-1 block text-xs font-semibold text-navy">
              Publish Status
            </label>
            <select
              id="service-status"
              value={status}
              onChange={(e) => onStatusChange(e.target.value as PublishStatusDto)}
              className={INPUT_CLASS}
            >
              <option value="DRAFT">Draft (hidden from public)</option>
              <option value="PUBLISHED">Published (live)</option>
              <option value="ARCHIVED">Archived (hidden)</option>
            </select>
          </div>

          <div>
            <label htmlFor="service-sort-order" className="mb-1 block text-xs font-semibold text-navy">
              Sort Order
            </label>
            <input
              id="service-sort-order"
              type="number"
              min={0}
              step={1}
              value={sortOrderInput}
              onChange={(e) => {
                const raw = e.target.value;
                setSortOrderInput(raw);
                const trimmed = raw.trim();
                if (trimmed === "") {
                  return;
                }
                const parsed = Number(trimmed);
                if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
                  onSortOrderChange(Math.max(0, Math.trunc(parsed)));
                }
              }}
              onBlur={() => {
                const trimmed = sortOrderInput.trim();
                const parsed = trimmed === "" ? 0 : Number(trimmed);
                const nextValue =
                  Number.isNaN(parsed) || !Number.isFinite(parsed)
                    ? 0
                    : Math.max(0, Math.trunc(parsed));
                setSortOrderInput(String(nextValue));
                onSortOrderChange(nextValue);
              }}
              className={INPUT_CLASS}
            />
            {fieldErrors.sortOrder && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.sortOrder}</p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="service-short-description" className="text-xs font-semibold text-navy">
              Short Description <span className="text-red-600">*</span>
            </label>
            <span className="text-[11px] text-secondary">{shortDescription.length}/500</span>
          </div>
          <textarea
            id="service-short-description"
            rows={2}
            maxLength={500}
            value={shortDescription}
            onChange={(e) => onShortDescriptionChange(e.target.value)}
            placeholder="Concise overview shown on the /services listing card and summaries"
            className={INPUT_CLASS}
          />
          {fieldErrors.shortDescription && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.shortDescription}</p>
          )}
        </div>
      </section>

      <ServiceHeroSeoFields
        title={title}
        heroImage={heroImage}
        seoTitle={seoTitle}
        seoDescription={seoDescription}
        fieldErrors={fieldErrors}
        onPickHeroImage={onPickHeroImage}
        onClearHeroImage={onClearHeroImage}
        onSeoChange={onSeoChange}
      />
    </div>
  );
}
