"use client";

/**
 * @fileoverview Single-block editor card supporting all 5 `blogContentBlockSchema` variants
 * (`paragraph`, `heading`, `list`, `image`, `quote`) with move-up, move-down, and remove controls.
 */

import {
  ArrowDown,
  ArrowUp,
  Heading,
  Image as ImageIcon,
  List,
  Pilcrow,
  Plus,
  Quote,
  Trash2,
} from "lucide-react";
import SafeMediaImage from "@/components/media/SafeMediaImage";
import type { BlogContentBlockDto } from "@/lib/validation/blog";
import { isPreviewableImageUrl } from "./types";

export interface BlogBlockItemEditorProps {
  index: number;
  totalBlocks: number;
  block: BlogContentBlockDto;
  fieldErrors: Record<string, string>;
  onChange: (nextBlock: BlogContentBlockDto) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  onPickImage: () => void;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-solid border-slate-300 bg-white px-3 py-2 text-sm text-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue";

const BLOCK_TYPE_META: Record<
  BlogContentBlockDto["type"],
  { label: string; Icon: typeof Pilcrow }
> = {
  paragraph: { label: "Paragraph", Icon: Pilcrow },
  heading: { label: "Heading", Icon: Heading },
  list: { label: "List", Icon: List },
  image: { label: "Image", Icon: ImageIcon },
  quote: { label: "Quote", Icon: Quote },
};

export default function BlogBlockItemEditor({
  index,
  totalBlocks,
  block,
  fieldErrors,
  onChange,
  onMoveUp,
  onMoveDown,
  onRemove,
  onPickImage,
}: BlogBlockItemEditorProps) {
  const { label, Icon } = BLOCK_TYPE_META[block.type];
  const prefix = `content.blocks.${index}`;

  const blockLevelError = fieldErrors[prefix];

  return (
    <div className="rounded-xl border border-solid border-slate-200 bg-slate-50/60 p-4">
      {/* Block toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-white text-xs font-bold text-navy shadow-xs border border-solid border-slate-200">
            {index + 1}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-solid border-slate-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-navy">
            <Icon className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
            {label}
            {block.type === "heading" ? ` (H${block.level})` : ""}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={index === 0}
            onClick={onMoveUp}
            aria-label={`Move block ${index + 1} up`}
            className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            Up
          </button>
          <button
            type="button"
            disabled={index === totalBlocks - 1}
            onClick={onMoveDown}
            aria-label={`Move block ${index + 1} down`}
            className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            Down
          </button>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove block ${index + 1}`}
            className="inline-flex items-center gap-1 rounded-lg border border-solid border-red-200 bg-red-50/70 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>

      {blockLevelError && (
        <p className="mb-2 text-xs text-red-600">{blockLevelError}</p>
      )}

      {/* Paragraph block */}
      {block.type === "paragraph" && (
        <div>
          <label
            htmlFor={`block-${index}-paragraph`}
            className="mb-1 block text-xs font-semibold text-navy"
          >
            Paragraph Text <span className="text-red-600">*</span>
          </label>
          <textarea
            id={`block-${index}-paragraph`}
            rows={4}
            value={block.text}
            onChange={(e) => onChange({ ...block, text: e.target.value })}
            placeholder="Write paragraph copy..."
            className={INPUT_CLASS}
          />
          {fieldErrors[`${prefix}.text`] && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors[`${prefix}.text`]}
            </p>
          )}
        </div>
      )}

      {/* Heading block */}
      {block.type === "heading" && (
        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label
              htmlFor={`block-${index}-heading-level`}
              className="mb-1 block text-xs font-semibold text-navy"
            >
              Level
            </label>
            <select
              id={`block-${index}-heading-level`}
              value={block.level}
              onChange={(e) =>
                onChange({
                  ...block,
                  level: e.target.value === "3" ? 3 : 2,
                })
              }
              className={INPUT_CLASS}
            >
              <option value={2}>H2 (Section)</option>
              <option value={3}>H3 (Subsection)</option>
            </select>
          </div>
          <div className="sm:col-span-3">
            <label
              htmlFor={`block-${index}-heading-text`}
              className="mb-1 block text-xs font-semibold text-navy"
            >
              Heading Text <span className="text-red-600">*</span>
            </label>
            <input
              id={`block-${index}-heading-text`}
              type="text"
              value={block.text}
              onChange={(e) => onChange({ ...block, text: e.target.value })}
              placeholder="Section heading (also added to Table of Contents)"
              className={INPUT_CLASS}
            />
            {fieldErrors[`${prefix}.text`] && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors[`${prefix}.text`]}
              </p>
            )}
          </div>
        </div>
      )}

      {/* List block */}
      {block.type === "list" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-navy">
              <input
                type="checkbox"
                checked={block.ordered}
                onChange={(e) =>
                  onChange({ ...block, ordered: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-blue focus:ring-blue"
              />
              Numbered list (ordered)
            </label>

            <button
              type="button"
              onClick={() =>
                onChange({ ...block, items: [...block.items, ""] })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Item
            </button>
          </div>

          <div className="space-y-2">
            {block.items.map((item, itemIdx) => {
              const itemError = fieldErrors[`${prefix}.items.${itemIdx}`];
              return (
                <div key={itemIdx} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-5 text-right font-mono text-xs text-secondary">
                      {block.ordered ? `${itemIdx + 1}.` : "•"}
                    </span>
                    <input
                      type="text"
                      aria-label={`List item ${itemIdx + 1}`}
                      value={item}
                      onChange={(e) => {
                        const nextItems = block.items.map((existing, idx) =>
                          idx === itemIdx ? e.target.value : existing
                        );
                        onChange({ ...block, items: nextItems });
                      }}
                      placeholder={`List item ${itemIdx + 1}`}
                      className={INPUT_CLASS}
                    />
                    <button
                      type="button"
                      disabled={block.items.length <= 1}
                      onClick={() => {
                        const nextItems = block.items.filter(
                          (_, idx) => idx !== itemIdx
                        );
                        onChange({ ...block, items: nextItems });
                      }}
                      aria-label={`Remove list item ${itemIdx + 1}`}
                      className="rounded-lg border border-solid border-slate-200 bg-white p-2 text-red-600 hover:bg-red-50 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  {itemError && (
                    <p className="pl-7 text-xs text-red-600">{itemError}</p>
                  )}
                </div>
              );
            })}
          </div>
          {fieldErrors[`${prefix}.items`] && (
            <p className="text-xs text-red-600">
              {fieldErrors[`${prefix}.items`]}
            </p>
          )}
        </div>
      )}

      {/* Image block */}
      {block.type === "image" && (
        <div className="grid gap-4 md:grid-cols-3">
          <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-white">
            {isPreviewableImageUrl(block.src) ? (
              <SafeMediaImage
                asset={{
                  secureUrl: block.src,
                  altText: block.alt || "Article image preview",
                }}
                alt={block.alt || "Article image preview"}
                fill
                sizes="(max-width: 768px) 100vw, 280px"
                className="object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-1 text-xs text-slate-400">
                <ImageIcon className="h-5 w-5" aria-hidden="true" />
                <span>No image URL</span>
              </div>
            )}
          </div>

          <div className="space-y-3 md:col-span-2">
            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label
                  htmlFor={`block-${index}-image-src`}
                  className="text-xs font-semibold text-navy"
                >
                  Image URL <span className="text-red-600">*</span>
                </label>
                <button
                  type="button"
                  onClick={onPickImage}
                  className="inline-flex items-center gap-1 rounded-lg border border-solid border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy hover:bg-slate-50"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
                  Pick from Media Library
                </button>
              </div>
              <input
                id={`block-${index}-image-src`}
                type="text"
                value={block.src}
                onChange={(e) => onChange({ ...block, src: e.target.value })}
                placeholder="https://res.cloudinary.com/... or /seed-assets/..."
                className={INPUT_CLASS}
              />
              {fieldErrors[`${prefix}.src`] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors[`${prefix}.src`]}
                </p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`block-${index}-image-alt`}
                  className="mb-1 block text-xs font-semibold text-navy"
                >
                  Alt Text
                </label>
                <input
                  id={`block-${index}-image-alt`}
                  type="text"
                  value={block.alt}
                  onChange={(e) => onChange({ ...block, alt: e.target.value })}
                  placeholder="Describe the image for accessibility"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor={`block-${index}-image-caption`}
                  className="mb-1 block text-xs font-semibold text-navy"
                >
                  Caption (optional)
                </label>
                <input
                  id={`block-${index}-image-caption`}
                  type="text"
                  value={block.caption ?? ""}
                  onChange={(e) =>
                    onChange({ ...block, caption: e.target.value })
                  }
                  placeholder="Optional figure caption"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quote block */}
      {block.type === "quote" && (
        <div className="space-y-3">
          <div>
            <label
              htmlFor={`block-${index}-quote-text`}
              className="mb-1 block text-xs font-semibold text-navy"
            >
              Quote Text <span className="text-red-600">*</span>
            </label>
            <textarea
              id={`block-${index}-quote-text`}
              rows={3}
              value={block.text}
              onChange={(e) => onChange({ ...block, text: e.target.value })}
              placeholder="Highlighted quote or takeaway..."
              className={INPUT_CLASS}
            />
            {fieldErrors[`${prefix}.text`] && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors[`${prefix}.text`]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={`block-${index}-quote-author`}
              className="mb-1 block text-xs font-semibold text-navy"
            >
              Quote Attribution (optional)
            </label>
            <input
              id={`block-${index}-quote-author`}
              type="text"
              value={block.author ?? ""}
              onChange={(e) => onChange({ ...block, author: e.target.value })}
              placeholder="e.g. Nahian Mussarat Isha"
              className={INPUT_CLASS}
            />
          </div>
        </div>
      )}
    </div>
  );
}
