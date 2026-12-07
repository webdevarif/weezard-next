import fs from "node:fs";
import path from "node:path";
import type { PrismaClient } from "../../src/generated/prisma/client";
import type { SeederResult } from "./types";

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

function collectFilesRecursive(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(fullPath));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (ext in MIME_BY_EXT) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

/**
 * Seeds MediaAsset rows for all local files in public/seed-assets/ and referenced public/services/ assets.
 * Matches existing records by `url` or `publicId` so Cloudinary sync updates stay idempotent.
 */
export async function seedMediaAssets(
  prisma: PrismaClient
): Promise<{ result: SeederResult; mediaByUrl: Map<string, string> }> {
  const publicRoot = path.resolve(process.cwd(), "public");
  const seedAssetsDir = path.join(publicRoot, "seed-assets");
  const serviceAssetsDir = path.join(publicRoot, "services");

  const files = [
    ...collectFilesRecursive(seedAssetsDir),
    ...collectFilesRecursive(serviceAssetsDir),
  ].sort();

  const existing = await prisma.mediaAsset.findMany({
    select: { id: true, url: true, publicId: true },
  });

  const mediaByUrl = new Map<string, string>();
  const existingPublicIds = new Set<string>();

  for (const row of existing) {
    mediaByUrl.set(row.url, row.id);
    existingPublicIds.add(row.publicId);
  }

  let inserted = 0;
  let skipped = 0;

  for (const fullPath of files) {
    const relFromPublic = path.relative(publicRoot, fullPath).replace(/\\/g, "/");
    const url = `/${relFromPublic}`;
    const publicId = `local/${relFromPublic}`;

    if (mediaByUrl.has(url) || existingPublicIds.has(publicId)) {
      skipped++;
      continue;
    }

    const stat = fs.statSync(fullPath);
    const ext = path.extname(fullPath).toLowerCase();
    const mimeType = MIME_BY_EXT[ext] ?? "application/octet-stream";
    const filename = path.basename(fullPath);
    const folder = path.dirname(relFromPublic).replace(/\\/g, "/");

    const created = await prisma.mediaAsset.create({
      data: {
        publicId,
        url,
        secureUrl: url,
        filename,
        mimeType,
        bytes: stat.size,
        folder,
        altText: filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
      },
      select: { id: true, url: true },
    });

    mediaByUrl.set(created.url, created.id);
    existingPublicIds.add(publicId);
    inserted++;
  }

  return {
    result: { entity: "MediaAsset", inserted, skipped },
    mediaByUrl,
  };
}
