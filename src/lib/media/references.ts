/**
 * @fileoverview Counts `MediaAsset` references across all referencing CMS tables
 * (`Service`, `BlogPost`, `PortfolioItem`, `PortfolioMedia`, `SiteChromeConfig`) before deletion.
 */

import { prisma } from "@/lib/db/prisma";
import type { MediaUsageBreakdown } from "./errors";

/**
 * Returns reference counts for a `MediaAsset` across all referencing CMS tables.
 */
export async function countMediaAssetReferences(
  mediaAssetId: string
): Promise<MediaUsageBreakdown> {
  const [
    services,
    blogPosts,
    portfolioItems,
    portfolioGallery,
    siteChromeHeaderLogos,
  ] = await Promise.all([
    prisma.service.count({ where: { heroImageId: mediaAssetId } }),
    prisma.blogPost.count({ where: { coverImageId: mediaAssetId } }),
    prisma.portfolioItem.count({ where: { thumbnailId: mediaAssetId } }),
    prisma.portfolioMedia.count({ where: { mediaAssetId } }),
    prisma.siteChromeConfig.count({ where: { headerLogoId: mediaAssetId } }),
  ]);

  return {
    services,
    blogPosts,
    portfolioItems,
    portfolioGallery,
    siteChromeHeaderLogos,
  };
}

/**
 * Returns `true` when any of the reference counts is greater than zero.
 */
export function isMediaAssetInUse(usage: MediaUsageBreakdown): boolean {
  return (
    usage.services > 0 ||
    usage.blogPosts > 0 ||
    usage.portfolioItems > 0 ||
    usage.portfolioGallery > 0 ||
    usage.siteChromeHeaderLogos > 0
  );
}
