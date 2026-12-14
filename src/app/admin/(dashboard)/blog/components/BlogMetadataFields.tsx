"use client";

/**
 * @fileoverview Core blog post metadata fields (`title`, `slug`, `excerpt`, `category`,
 * `tags`, `isFeatured`, `readTimeMinutes` with auto-calculate, `status`, `publishedAt`,
 * `authorName`, `authorRole`, `dateDisplay`).
 */

import { useEffect, useState } from "react";
import { Calculator, Plus, Star, X } from "lucide-react";
import { isReservedBlogSlug } from "@/lib/cms/blog-slugs";
import type { BlogPublishStatusDto } from "@/lib/validation/blog";

export interface BlogMetadataFieldsProps {
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  categories: string[];
  tags: string[];
  isFeatured: boolean;
  readTimeMinutes: number;
  status: BlogPublishStatusDto;
  publishedAtInput: string;
  authorName: string;
  authorRole: string;
  dateDisplay: string;
  fieldErrors: Record<string, string>;
  onTitleChange: (nextTitle: string) => void;
  onSlugChange: (nextSlug: string) => void;
  onExcerptChange: (nextExcerpt: string) => void;
  onCategoryChange: (nextCategory: string) => void;
  onAddTags: (rawTags: string) => void;
  onRemoveTag: (tag: string) => void;
  onFeaturedChange: (nextFeatured: boolean) => void;
  onReadTimeChange: (nextMinutes: number) => void;
  onRecalculateReadTime: () => void;
  onStatusChange: (nextStatus: BlogPublishStatusDto) => void;
  onPublishedAtChange: (nextValue: string) => void;
  onAuthorNameChange: (nextValue: string) => void;
  onAuthorRoleChange: (nextValue: string) => void;
  onDateDisplayChange: (nextValue: string) => void;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue";

export default function BlogMetadataFields({
  title,
  slug,
  excerpt,
  category,
  categories,
  tags,
  isFeatured,
  readTimeMinutes,
  status,
  publishedAtInput,
  authorName,
  authorRole,
  dateDisplay,
  fieldErrors,
  onTitleChange,
  onSlugChange,
  onExcerptChange,
  onCategoryChange,
  onAddTags,
  onRemoveTag,
  onFeaturedChange,
  onReadTimeChange,
  onRecalculateReadTime,
  onStatusChange,
  onPublishedAtChange,
  onAuthorNameChange,
  onAuthorRoleChange,
  onDateDisplayChange,
}: BlogMetadataFieldsProps) {
  const [tagDraft, setTagDraft] = useState("");
  const [readTimeInput, setReadTimeInput] = useState(() =>
    String(Number.isFinite(readTimeMinutes) ? readTimeMinutes : 1)
  );

  useEffect(() => {
    const normalized = Number.isFinite(readTimeMinutes)
      ? Math.max(1, Math.min(120, Math.trunc(readTimeMinutes)))
      : 1;
    setReadTimeInput((prev) => {
      if (prev.trim() === "") return prev;
      const parsed = Number(prev);
      if (
        Number.isFinite(parsed) &&
        Math.max(1, Math.min(120, Math.trunc(parsed))) === normalized
      ) {
        return prev;
      }
      return String(normalized);
    });
  }, [readTimeMinutes]);

  const normalizedSlug = slug.trim().toLowerCase();
  const showReservedSlugWarning =
    normalizedSlug.length > 0 && isReservedBlogSlug(normalizedSlug);

  function commitTagDraft() {
    if (!tagDraft.trim()) return;
    onAddTags(tagDraft);
    setTagDraft("");
  }

  return (
    <section
      aria-labelledby="blog-details-heading"
      className="space-y-5 rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="blog-details-heading"
            className="font-dm-sans text-base font-bold text-navy"
          >
            Article Details &amp; Publishing
          </h2>
          <p className="mt-0.5 text-xs text-secondary">
            Configure article identity, taxonomy, featured placement, read time, and author byline.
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
          Featured Post
        </label>
      </div>

      {/* Title & Slug */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="blog-title"
              className="text-xs font-semibold text-navy"
            >
              Post Title <span className="text-red-600">*</span>
            </label>
            <span className="text-[11px] text-secondary">
              {title.length}/220
            </span>
          </div>
          <input
            id="blog-title"
            type="text"
            maxLength={220}
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="e.g. What Does PPC Stand For In Marketing?"
            className={INPUT_CLASS}
          />
          {fieldErrors.title && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.title}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="blog-slug"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            URL Slug <span className="text-red-600">*</span>
          </label>
          <input
            id="blog-slug"
            type="text"
            maxLength={120}
            value={slug}
            onChange={(e) => onSlugChange(e.target.value)}
            placeholder="e.g. what-does-ppc-stand-for"
            className="w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 font-mono text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
          {showReservedSlugWarning ? (
            <p className="mt-1 text-xs text-red-600">
              Slug &ldquo;{normalizedSlug}&rdquo; is reserved and cannot be used for a blog post.
            </p>
          ) : fieldErrors.slug ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.slug}</p>
          ) : (
            <p className="mt-1 text-[11px] text-secondary">
              Live URL:{" "}
              <code className="font-mono">
                /en/blog/{normalizedSlug || "..."}
              </code>
            </p>
          )}
        </div>
      </div>

      {/* Excerpt */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label
            htmlFor="blog-excerpt"
            className="text-xs font-semibold text-navy"
          >
            Excerpt <span className="text-red-600">*</span>
          </label>
          <span className="text-[11px] text-secondary">
            {excerpt.length}/600
          </span>
        </div>
        <textarea
          id="blog-excerpt"
          rows={3}
          maxLength={600}
          value={excerpt}
          onChange={(e) => onExcerptChange(e.target.value)}
          placeholder="Concise summary displayed on /blog cards and article introductions"
          className={INPUT_CLASS}
        />
        {fieldErrors.excerpt && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.excerpt}</p>
        )}
      </div>

      {/* Category, Status, Published At, Read Time */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="blog-category"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Category <span className="text-red-600">*</span>
          </label>
          <input
            id="blog-category"
            type="text"
            list="blog-category-suggestions"
            maxLength={80}
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            placeholder="e.g. Digital Marketing"
            className={INPUT_CLASS}
          />
          <datalist id="blog-category-suggestions">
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
            htmlFor="blog-status"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Publish Status
          </label>
          <select
            id="blog-status"
            value={status}
            onChange={(e) =>
              onStatusChange(e.target.value as BlogPublishStatusDto)
            }
            className={INPUT_CLASS}
          >
            <option value="DRAFT">Draft (hidden from public)</option>
            <option value="PUBLISHED">Published (live)</option>
            <option value="ARCHIVED">Archived (hidden)</option>
          </select>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="blog-published-at"
              className="text-xs font-semibold text-navy"
            >
              Published At
            </label>
            {publishedAtInput && (
              <button
                type="button"
                onClick={() => onPublishedAtChange("")}
                className="text-[11px] font-semibold text-secondary hover:text-navy"
              >
                Clear
              </button>
            )}
          </div>
          <input
            id="blog-published-at"
            type="datetime-local"
            value={publishedAtInput}
            onChange={(e) => onPublishedAtChange(e.target.value)}
            className={INPUT_CLASS}
          />
          {fieldErrors.publishedAt ? (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors.publishedAt}
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-secondary">
              Auto-set on publish if left blank.
            </p>
          )}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <label
              htmlFor="blog-read-time"
              className="text-xs font-semibold text-navy"
            >
              Read Time (min) <span className="text-red-600">*</span>
            </label>
            <button
              type="button"
              onClick={onRecalculateReadTime}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue hover:underline"
            >
              <Calculator className="h-3 w-3" aria-hidden="true" />
              Auto-calculate
            </button>
          </div>
          <input
            id="blog-read-time"
            type="number"
            min={1}
            max={120}
            step={1}
            value={readTimeInput}
            onChange={(e) => {
              const raw = e.target.value;
              setReadTimeInput(raw);
              const trimmed = raw.trim();
              if (!trimmed) return;
              const parsed = Number(trimmed);
              if (Number.isFinite(parsed)) {
                onReadTimeChange(Math.trunc(parsed));
              }
            }}
            onBlur={() => {
              const trimmed = readTimeInput.trim();
              const parsed = trimmed === "" ? 1 : Number(trimmed);
              const clamped = Number.isFinite(parsed)
                ? Math.max(1, Math.min(120, Math.trunc(parsed)))
                : 1;
              setReadTimeInput(String(clamped));
              onReadTimeChange(clamped);
            }}
            className={INPUT_CLASS}
          />
          {fieldErrors.readTimeMinutes && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors.readTimeMinutes}
            </p>
          )}
        </div>
      </div>

      {/* Author & Display Date */}
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="blog-author-name"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Author Name <span className="text-red-600">*</span>
          </label>
          <input
            id="blog-author-name"
            type="text"
            maxLength={120}
            value={authorName}
            onChange={(e) => onAuthorNameChange(e.target.value)}
            placeholder="Nahian Mussarat Isha"
            className={INPUT_CLASS}
          />
          {fieldErrors["content.authorName"] && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors["content.authorName"]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="blog-author-role"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Author Role
          </label>
          <input
            id="blog-author-role"
            type="text"
            maxLength={120}
            value={authorRole}
            onChange={(e) => onAuthorRoleChange(e.target.value)}
            placeholder="e.g. Digital Marketing Strategist"
            className={INPUT_CLASS}
          />
          {fieldErrors["content.authorRole"] && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors["content.authorRole"]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="blog-date-display"
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Custom Display Date
          </label>
          <input
            id="blog-date-display"
            type="text"
            maxLength={80}
            value={dateDisplay}
            onChange={(e) => onDateDisplayChange(e.target.value)}
            placeholder="e.g. Jul 27 2025 (optional override)"
            className={INPUT_CLASS}
          />
          {fieldErrors["content.dateDisplay"] && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors["content.dateDisplay"]}
            </p>
          )}
        </div>
      </div>

      {/* Tags */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label
            htmlFor="blog-tags-input"
            className="text-xs font-semibold text-navy"
          >
            Tags
          </label>
          <span className="text-[11px] text-secondary">{tags.length}/20</span>
        </div>

        <div className="flex gap-2">
          <input
            id="blog-tags-input"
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
