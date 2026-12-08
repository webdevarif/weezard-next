"use client";

/**
 * @fileoverview Core portfolio project details (`title`, `slug`, `clientName`, `category`,
 * `projectUrl`, `tags`, `sortOrder`, `status`, `isFeatured`, `summary`, `challenge`, `solution`).
 */

import { useState } from "react";
import { Plus, Star, X } from "lucide-react";
import { isReservedPortfolioSlug } from "@/lib/cms/portfolio-slugs";
import type { PortfolioPublishStatusDto } from "@/lib/validation/portfolio";
import type { PortfolioFieldErrors } from "./types";

export interface PortfolioDetailsFieldsProps {
  title: string;
  slug: string;
  clientName: string;
  category: string;
  categories: string[];
  projectUrl: string;
  tags: string[];
  sortOrderInput: string;
  status: PortfolioPublishStatusDto;
  isFeatured: boolean;
  summary: string;
  challenge: string;
  solution: string;
  fieldErrors: PortfolioFieldErrors;
  onTitleChange: (nextTitle: string) => void;
  onSlugChange: (nextSlug: string) => void;
  onClientNameChange: (nextClient: string) => void;
  onCategoryChange: (nextCategory: string) => void;
  onProjectUrlChange: (nextUrl: string) => void;
  onAddTags: (rawTags: string) => void;
  onRemoveTag: (tag: string) => void;
  onSortOrderChange: (nextSortOrder: string) => void;
  onStatusChange: (nextStatus: PortfolioPublishStatusDto) => void;
  onFeaturedChange: (nextFeatured: boolean) => void;
  onSummaryChange: (nextSummary: string) => void;
  onChallengeChange: (nextChallenge: string) => void;
  onSolutionChange: (nextSolution: string) => void;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue";

export default function PortfolioDetailsFields({
  title,
  slug,
  clientName,
  category,
  categories,
  projectUrl,
  tags,
  sortOrderInput,
  status,
  isFeatured,
  summary,
  challenge,
  solution,
  fieldErrors,
  onTitleChange,
  onSlugChange,
  onClientNameChange,
  onCategoryChange,
  onProjectUrlChange,
  onAddTags,
  onRemoveTag,
  onSortOrderChange,
  onStatusChange,
  onFeaturedChange,
  onSummaryChange,
  onChallengeChange,
  onSolutionChange,
}: PortfolioDetailsFieldsProps) {
  const [tagDraft, setTagDraft] = useState("");
  const normalizedSlug = slug.trim().toLowerCase();
  const showReservedSlugWarning =
    normalizedSlug.length > 0 && isReservedPortfolioSlug(normalizedSlug);

  function commitTagDraft() {
    if (!tagDraft.trim()) return;
    onAddTags(tagDraft);
    setTagDraft("");
  }

  return (
    <section
      aria-labelledby="portfolio-details-heading"
      className="space-y-5 rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="portfolio-details-heading"
            className="font-dm-sans text-base font-bold text-navy"
          >
            Project Identity &amp; Narrative
          </h2>
          <p className="mt-0.5 text-xs text-secondary">
            Configure project title, URL slug, client metadata, showcase order, and core problem/solution copy.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-solid border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-100">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => onFeaturedChange(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue focus:ring-blue"
          />
          <Star
            className={`h-3.5 w-3.5 ${isFeatured ? "fill-amber-500 text-amber-500" : "text-slate-400"}`}
            aria-hidden="true"
          />
          Featured Project
        </label>
      </div>

      {/* Title & Slug */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="portfolio-title"
              className="text-xs font-semibold text-navy"
            >
              Project Title <span className="text-red-600">*</span>
            </label>
            <span className="text-[11px] text-secondary">
              {title.length}/200
            </span>
          </div>
          <input
            id="portfolio-title"
            type="text"
            maxLength={200}
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="e.g. Finance Management App"
            className={INPUT_CLASS}
          />
          {fieldErrors.title && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.title}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="portfolio-slug"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            URL Slug <span className="text-red-600">*</span>
          </label>
          <input
            id="portfolio-slug"
            type="text"
            maxLength={120}
            value={slug}
            onChange={(e) => onSlugChange(e.target.value)}
            placeholder="e.g. finance-management-app"
            className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 font-mono text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
          {showReservedSlugWarning ? (
            <p className="mt-1 text-xs text-red-600">
              Slug &ldquo;{normalizedSlug}&rdquo; is reserved and cannot be used for a portfolio item.
            </p>
          ) : fieldErrors.slug ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.slug}</p>
          ) : (
            <p className="mt-1 text-[11px] text-secondary">
              Live URL:{" "}
              <code className="font-mono">
                /en/portfolio/{normalizedSlug || "..."}
              </code>
            </p>
          )}
        </div>
      </div>

      {/* Client, Category, Project URL */}
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="portfolio-client"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Client Name <span className="text-red-600">*</span>
          </label>
          <input
            id="portfolio-client"
            type="text"
            maxLength={160}
            value={clientName}
            onChange={(e) => onClientNameChange(e.target.value)}
            placeholder="e.g. BigBank"
            className={INPUT_CLASS}
          />
          {fieldErrors.clientName && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors.clientName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="portfolio-category"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Category <span className="text-red-600">*</span>
          </label>
          <input
            id="portfolio-category"
            type="text"
            list="portfolio-category-suggestions"
            maxLength={100}
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            placeholder="e.g. UI/UX Design"
            className={INPUT_CLASS}
          />
          <datalist id="portfolio-category-suggestions">
            {categories.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
          {fieldErrors.category && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.category}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="portfolio-project-url"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            External Project URL
          </label>
          <input
            id="portfolio-project-url"
            type="url"
            value={projectUrl}
            onChange={(e) => onProjectUrlChange(e.target.value)}
            placeholder="https://example.com"
            className={INPUT_CLASS}
          />
          {fieldErrors.projectUrl && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors.projectUrl}
            </p>
          )}
        </div>
      </div>

      {/* Status & Sort Order */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="portfolio-status"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Publish Status
          </label>
          <select
            id="portfolio-status"
            value={status}
            onChange={(e) =>
              onStatusChange(e.target.value as PortfolioPublishStatusDto)
            }
            className={INPUT_CLASS}
          >
            <option value="DRAFT">Draft (hidden from public)</option>
            <option value="PUBLISHED">Published (live)</option>
            <option value="ARCHIVED">Archived (hidden)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="portfolio-sort-order"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Sort Order <span className="text-red-600">*</span>
          </label>
          <input
            id="portfolio-sort-order"
            type="number"
            min={0}
            step={1}
            value={sortOrderInput}
            onChange={(e) => onSortOrderChange(e.target.value)}
            className={INPUT_CLASS}
          />
          {fieldErrors.sortOrder && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors.sortOrder}
            </p>
          )}
        </div>
      </div>

      {/* Summary */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label
            htmlFor="portfolio-summary"
            className="text-xs font-semibold text-navy"
          >
            Summary <span className="text-red-600">*</span>
          </label>
          <span className="text-[11px] text-secondary">
            {summary.length}/1000
          </span>
        </div>
        <textarea
          id="portfolio-summary"
          rows={3}
          maxLength={1000}
          value={summary}
          onChange={(e) => onSummaryChange(e.target.value)}
          placeholder="Concise overview displayed on /portfolio cards and hero banner"
          className={INPUT_CLASS}
        />
        {fieldErrors.summary && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.summary}</p>
        )}
      </div>

      {/* Challenge & Solution */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="portfolio-challenge"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Challenge <span className="text-red-600">*</span>
          </label>
          <textarea
            id="portfolio-challenge"
            rows={4}
            value={challenge}
            onChange={(e) => onChallengeChange(e.target.value)}
            placeholder="Describe the core client problem or technical constraint..."
            className={INPUT_CLASS}
          />
          {fieldErrors.challenge && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors.challenge}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="portfolio-solution"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Solution <span className="text-red-600">*</span>
          </label>
          <textarea
            id="portfolio-solution"
            rows={4}
            value={solution}
            onChange={(e) => onSolutionChange(e.target.value)}
            placeholder="Describe how Weezard designed and shipped the solution..."
            className={INPUT_CLASS}
          />
          {fieldErrors.solution && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.solution}</p>
          )}
        </div>
      </div>

      {/* Tags */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label
            htmlFor="portfolio-tags-input"
            className="text-xs font-semibold text-navy"
          >
            Tags
          </label>
          <span className="text-[11px] text-secondary">{tags.length}/20</span>
        </div>

        <div className="flex gap-2">
          <input
            id="portfolio-tags-input"
            type="text"
            value={tagDraft}
            onChange={(e) => setTagDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                commitTagDraft();
              }
            }}
            placeholder="Type tag(s) separated by commas and press Enter"
            className={INPUT_CLASS}
          />
          <button
            type="button"
            onClick={commitTagDraft}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add
          </button>
        </div>

        {tags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 rounded-full border border-solid border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-navy"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => onRemoveTag(tag)}
                  aria-label={`Remove tag ${tag}`}
                  className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-navy"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        )}
        {fieldErrors.tags && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.tags}</p>
        )}
      </div>
    </section>
  );
}
