import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PrismaPg } from "@prisma/adapter-pg";
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
import { Pool } from "pg";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import { cloudinaryEnvSchema, parseEnv } from "../src/lib/validation/env";

// Load .env.local first, then fall back to .env
dotenv.config({ path: ".env.local" });
dotenv.config();

export type CloudinaryUploadFn = (
  localFile: string,
  options: {
    public_id: string;
    overwrite: boolean;
    resource_type: "image";
  }
) => Promise<{
  public_id: string;
  secure_url: string;
  width?: number;
  height?: number;
  bytes?: number;
}>;

export function replaceUrlsInJson(
  value: unknown,
  urlMap: Map<string, string>
): { changed: boolean; next: unknown } {
  if (typeof value === "string") {
    const replacement = urlMap.get(value);
    if (replacement && replacement !== value) {
      return { changed: true, next: replacement };
    }
    return { changed: false, next: value };
  }

  if (Array.isArray(value)) {
    let changed = false;
    const next = value.map((item) => {
      const res = replaceUrlsInJson(item, urlMap);
      if (res.changed) changed = true;
      return res.next;
    });
    return { changed, next };
  }

  if (value && typeof value === "object") {
    let changed = false;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      const res = replaceUrlsInJson(v, urlMap);
      if (res.changed) changed = true;
      out[k] = res.next;
    }
    return { changed, next: out };
  }

  return { changed: false, next: value };
}

function isDirectEntrypoint(metaUrl: string): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    const a = fs.realpathSync(path.resolve(entry));
    const b = fs.realpathSync(fileURLToPath(metaUrl));
    return process.platform === "win32"
      ? a.toLowerCase() === b.toLowerCase()
      : a === b;
  } catch {
    return pathToFileURL(path.resolve(entry)).href === metaUrl;
  }
}

export async function syncCloudinaryAssets(
  prisma: PrismaClient,
  options?: {
    publicRoot?: string;
    uploadFile?: CloudinaryUploadFn;
  }
): Promise<{ uploaded: number; mappedUrls: number }> {
  const publicRoot = options?.publicRoot ?? path.resolve(process.cwd(), "public");
  const uploadFile: CloudinaryUploadFn =
    options?.uploadFile ??
    ((file, uploadOpts) => cloudinary.uploader.upload(file, uploadOpts));

  const localAssets = await prisma.mediaAsset.findMany({
    where: { publicId: { startsWith: "local/" } },
  });

  const urlMap = new Map<string, string>();
  let uploaded = 0;

  for (const asset of localAssets) {
    const relPath = asset.url.replace(/^\/+/, "");
    const localFile = path.join(publicRoot, relPath);
    if (!fs.existsSync(localFile)) {
      console.warn(`[seed:cloudinary] Missing local file: ${localFile}`);
      continue;
    }

    const targetPublicId = `weezard/${relPath.replace(/\.[^.]+$/, "")}`;
    const res = await uploadFile(localFile, {
      public_id: targetPublicId,
      overwrite: false,
      resource_type: "image",
    });

    await prisma.mediaAsset.update({
      where: { id: asset.id },
      data: {
        publicId: res.public_id,
        secureUrl: res.secure_url,
        width: res.width ?? asset.width,
        height: res.height ?? asset.height,
        bytes: res.bytes ?? asset.bytes,
      },
    });

    urlMap.set(asset.url, res.secure_url);
    uploaded++;
  }

  // Build retry-safe urlMap from all already-synced MediaAsset rows where url !== secureUrl
  const syncedAssets = await prisma.mediaAsset.findMany({
    select: { url: true, secureUrl: true },
  });

  for (const asset of syncedAssets) {
    if (
      asset.url.startsWith("/") &&
      asset.secureUrl &&
      asset.url !== asset.secureUrl
    ) {
      urlMap.set(asset.url, asset.secureUrl);
    }
  }

  if (urlMap.size > 0) {
    const pages = await prisma.page.findMany({
      select: { id: true, ogImageUrl: true, sections: true },
    });
    for (const page of pages) {
      const { changed, next } = replaceUrlsInJson(page.sections, urlMap);
      const ogReplacement = page.ogImageUrl
        ? urlMap.get(page.ogImageUrl)
        : undefined;
      const ogChanged = Boolean(ogReplacement && ogReplacement !== page.ogImageUrl);
      if (changed || ogChanged) {
        await prisma.page.update({
          where: { id: page.id },
          data: {
            ...(changed ? { sections: next as Prisma.InputJsonValue } : {}),
            ...(ogChanged ? { ogImageUrl: ogReplacement } : {}),
          },
        });
      }
    }

    const services = await prisma.service.findMany({
      select: { id: true, sections: true },
    });
    for (const svc of services) {
      const { changed, next } = replaceUrlsInJson(svc.sections, urlMap);
      if (changed) {
        await prisma.service.update({
          where: { id: svc.id },
          data: { sections: next as Prisma.InputJsonValue },
        });
      }
    }

    const portfolios = await prisma.portfolioItem.findMany({
      select: { id: true, caseStudy: true },
    });
    for (const item of portfolios) {
      if (!item.caseStudy) continue;
      const { changed, next } = replaceUrlsInJson(item.caseStudy, urlMap);
      if (changed) {
        await prisma.portfolioItem.update({
          where: { id: item.id },
          data: { caseStudy: next as Prisma.InputJsonValue },
        });
      }
    }

    const posts = await prisma.blogPost.findMany({
      select: { id: true, content: true },
    });
    for (const post of posts) {
      const { changed, next } = replaceUrlsInJson(post.content, urlMap);
      if (changed) {
        await prisma.blogPost.update({
          where: { id: post.id },
          data: { content: next as Prisma.InputJsonValue },
        });
      }
    }

    const testimonials = await prisma.testimonial.findMany({
      select: { id: true, authorAvatarUrl: true },
    });
    for (const item of testimonials) {
      const avatarReplacement = item.authorAvatarUrl
        ? urlMap.get(item.authorAvatarUrl)
        : undefined;
      if (avatarReplacement && avatarReplacement !== item.authorAvatarUrl) {
        await prisma.testimonial.update({
          where: { id: item.id },
          data: { authorAvatarUrl: avatarReplacement },
        });
      }
    }
  }

  return { uploaded, mappedUrls: urlMap.size };
}

async function main(): Promise<void> {
  const env = parseEnv(cloudinaryEnvSchema);
  cloudinary.config({
    cloud_name: env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });

  const connectionString =
    process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("DATABASE_URL or DIRECT_URL must be configured.");
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const { uploaded } = await syncCloudinaryAssets(prisma);
    console.log(`[seed:cloudinary] Uploaded/updated ${uploaded} assets.`);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

if (isDirectEntrypoint(import.meta.url)) {
  main().catch((err) => {
    console.error(
      "[seed:cloudinary] Failed:",
      err instanceof Error ? err.message : err
    );
    process.exit(1);
  });
}
