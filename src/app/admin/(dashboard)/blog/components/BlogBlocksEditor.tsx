"use client";

/**
 * @fileoverview Ordered 5-block article content editor for `/admin/blog`.
 * Manages adding, updating, reordering (move up/down), and removing content blocks.
 */

import { Heading, Image as ImageIcon, List, Pilcrow, Quote } from "lucide-react";
import type { BlogContentBlockDto } from "@/lib/validation/blog";
import BlogBlockItemEditor from "./BlogBlockItemEditor";
import type { BlogBlockType } from "./types";

export interface BlogBlocksEditorProps {
  blocks: BlogContentBlockDto[];
  fieldErrors: Record<string, string>;
  onAddBlock: (type: BlogBlockType) => void;
  onUpdateBlock: (index: number, nextBlock: BlogContentBlockDto) => void;
  onMoveBlock: (index: number, direction: "up" | "down") => void;
  onRemoveBlock: (index: number) => void;
  onPickBlockImage: (index: number) => void;
}

const ADD_BLOCK_OPTIONS: Array<{
  type: BlogBlockType;
  label: string;
  Icon: typeof Pilcrow;
}> = [
  { type: "paragraph", label: "Paragraph", Icon: Pilcrow },
  { type: "heading", label: "Heading", Icon: Heading },
  { type: "list", label: "List", Icon: List },
  { type: "image", label: "Image", Icon: ImageIcon },
  { type: "quote", label: "Quote", Icon: Quote },
];

export default function BlogBlocksEditor({
  blocks,
  fieldErrors,
  onAddBlock,
  onUpdateBlock,
  onMoveBlock,
  onRemoveBlock,
  onPickBlockImage,
}: BlogBlocksEditorProps) {
  return (
    <section
      aria-labelledby="blog-blocks-heading"
      className="space-y-4 rounded-xl border border-solid border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="blog-blocks-heading"
            className="font-dm-sans text-base font-bold text-navy"
          >
            Article Content Blocks
          </h2>
          <p className="mt-0.5 text-xs text-secondary">
            Build structured article content using paragraphs, headings (auto-indexed in Table of Contents), lists, images, and quotes.
          </p>
        </div>

        <span className="text-xs font-medium text-secondary">
          {blocks.length} {blocks.length === 1 ? "block" : "blocks"}
        </span>
      </div>

      {fieldErrors["content.blocks"] && (
        <div
          role="alert"
          className="rounded-lg border border-solid border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {fieldErrors["content.blocks"]}
        </div>
      )}

      {blocks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center">
          <p className="text-sm font-semibold text-navy">
            No content blocks yet
          </p>
          <p className="mt-1 text-xs text-secondary">
            Add at least one paragraph, heading, list, image, or quote block below.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {blocks.map((block, index) => (
            <BlogBlockItemEditor
              key={`${block.type}-${index}`}
              index={index}
              totalBlocks={blocks.length}
              block={block}
              fieldErrors={fieldErrors}
              onChange={(nextBlock) => onUpdateBlock(index, nextBlock)}
              onMoveUp={() => onMoveBlock(index, "up")}
              onMoveDown={() => onMoveBlock(index, "down")}
              onRemove={() => onRemoveBlock(index)}
              onPickImage={() => onPickBlockImage(index)}
            />
          ))}
        </div>
      )}

      {/* Add block toolbar */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3">
        <span className="mr-1 text-xs font-semibold text-secondary">
          Add block:
        </span>
        {ADD_BLOCK_OPTIONS.map(({ type, label, Icon }) => (
          <button
            key={type}
            type="button"
            onClick={() => onAddBlock(type)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-solid border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            <Icon className="h-3.5 w-3.5 text-blue" aria-hidden="true" />
            + {label}
          </button>
        ))}
      </div>
    </section>
  );
}
