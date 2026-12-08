/**
 * @fileoverview Deterministic table of contents extractor for structured blog heading blocks.
 */

import type { BlogBlockLike } from "./blog-read-time";

export interface BlogTocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

function slugifyHeading(text: string): string {
  const normalized = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return normalized.length > 0 ? normalized : "section";
}

/**
 * Extracts level 2 and 3 headings from blog blocks and assigns deterministic, unique DOM `id`s
 * (appending `-2`, `-3`, etc. when duplicate heading text appears).
 */
export function extractBlogToc(
  blocks: ReadonlyArray<BlogBlockLike> | null | undefined
): BlogTocItem[] {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return [];
  }

  const toc: BlogTocItem[] = [];
  const baseCounts = new Map<string, number>();
  const usedIds = new Set<string>();

  for (const block of blocks) {
    if (!block || typeof block !== "object" || block.type !== "heading") {
      continue;
    }

    const level = block.level;
    if (level !== 2 && level !== 3) {
      continue;
    }

    if (typeof block.text !== "string") {
      continue;
    }

    const text = block.text.trim();
    if (text.length === 0) {
      continue;
    }

    const baseId = slugifyHeading(text);
    const seenCount = (baseCounts.get(baseId) ?? 0) + 1;
    baseCounts.set(baseId, seenCount);

    let candidateId = seenCount === 1 ? baseId : `${baseId}-${seenCount}`;
    let collisionSuffix = seenCount;
    while (usedIds.has(candidateId)) {
      collisionSuffix += 1;
      candidateId = `${baseId}-${collisionSuffix}`;
    }

    usedIds.add(candidateId);
    toc.push({
      id: candidateId,
      text,
      level,
    });
  }

  return toc;
}
