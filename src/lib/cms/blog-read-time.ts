/**
 * @fileoverview Word-count read time estimator for structured blog content blocks.
 */

import type { SeedBlogContentBlock } from "@/lib/seed-data/blog";

const WORDS_PER_MINUTE = 200;
const MIN_READ_TIME_MINUTES = 1;
const MAX_READ_TIME_MINUTES = 120;

export type BlogBlockLike =
  | Partial<SeedBlogContentBlock>
  | Record<string, unknown>;

function countWords(text: unknown): number {
  if (typeof text !== "string") {
    return 0;
  }
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return 0;
  }
  return trimmed.split(/\s+/).length;
}

/**
 * Estimates reading time in minutes (clamped to `1..120`) across structured blog content blocks.
 */
export function estimateBlogReadTimeMinutes(
  blocks: ReadonlyArray<BlogBlockLike> | null | undefined
): number {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return MIN_READ_TIME_MINUTES;
  }

  let totalWords = 0;

  for (const block of blocks) {
    if (!block || typeof block !== "object") {
      continue;
    }

    switch (block.type) {
      case "paragraph":
      case "heading":
        totalWords += countWords(block.text);
        break;
      case "list":
        if (Array.isArray(block.items)) {
          for (const item of block.items) {
            totalWords += countWords(item);
          }
        }
        break;
      case "quote":
        totalWords += countWords(block.text);
        totalWords += countWords(block.author);
        break;
      case "image":
        totalWords += countWords(block.caption);
        break;
      default:
        break;
    }
  }

  const estimated = Math.ceil(totalWords / WORDS_PER_MINUTE);
  return Math.max(
    MIN_READ_TIME_MINUTES,
    Math.min(MAX_READ_TIME_MINUTES, estimated)
  );
}
