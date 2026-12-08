import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PrismaPg } from "@prisma/adapter-pg";
import dotenv from "dotenv";
import { Pool } from "pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { seedInitialAdmin } from "./seeders/admin";
import {
  seedBlogPosts,
  seedPortfolioItems,
  seedPricingPlans,
  seedTestimonials,
} from "./seeders/content";
import { seedMediaAssets } from "./seeders/media";
import { seedNavigation } from "./seeders/navigation";
import { seedPages } from "./seeders/pages";
import { seedServices } from "./seeders/services";
import type { SeedContext, SeederResult } from "./seeders/types";

// Load .env.local first (Next.js convention), then fall back to .env
dotenv.config({ path: ".env.local" });
dotenv.config();

function assertProductionResetAllowed(): void {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_PRODUCTION_SEED_RESET !== "true"
  ) {
    throw new Error(
      "Refusing to run --force-reset in production without ALLOW_PRODUCTION_SEED_RESET=true."
    );
  }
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

export async function resetSeededCmsTables(prisma: PrismaClient): Promise<void> {
  assertProductionResetAllowed();

  // Delete in Restrict-safe order, preserving AdminUser, Session, Account, Verification, Lead, and admin-uploaded MediaAssets
  await prisma.$transaction(async (tx) => {
    await tx.portfolioMedia.deleteMany({});
    await tx.portfolioItem.deleteMany({});
    await tx.blogPost.deleteMany({});
    await tx.pricingPlan.deleteMany({});
    await tx.testimonial.deleteMany({});
    await tx.service.deleteMany({});
    await tx.serviceTemplate.deleteMany({});
    await tx.page.deleteMany({});
    await tx.pageTemplate.deleteMany({});
    await tx.siteChromeConfig.deleteMany({});
    await tx.navigationMenuItem.deleteMany({});
    await tx.navigationMenu.deleteMany({});
    await tx.mediaAsset.deleteMany({
      where: {
        OR: [
          { publicId: { startsWith: "local/" } },
          { url: { startsWith: "/seed-assets/" } },
          { url: { startsWith: "/services/" } },
        ],
      },
    });
  });
}

async function main(): Promise<void> {
  const forceReset = process.argv.includes("--force-reset");

  if (forceReset) {
    assertProductionResetAllowed();
  }

  const connectionString =
    process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("DATABASE_URL or DIRECT_URL must be configured to run seed.");
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    if (forceReset) {
      console.log("[seed] --force-reset active: clearing seeded CMS tables...");
      await resetSeededCmsTables(prisma);
    }

    const results: SeederResult[] = [];
    results.push(await seedInitialAdmin(prisma));

    const { result: mediaResult, mediaByUrl } = await seedMediaAssets(prisma);
    results.push(mediaResult);

    const ctx: SeedContext = { prisma, mediaByUrl };
    results.push(...(await seedPages(ctx)));
    results.push(...(await seedServices(ctx)));
    results.push(await seedPricingPlans(ctx));
    results.push(...(await seedPortfolioItems(ctx)));
    results.push(await seedBlogPosts(ctx));
    results.push(await seedTestimonials(ctx));
    results.push(...(await seedNavigation(prisma)));

    console.log("\n[seed] Complete:");
    for (const r of results) {
      console.log(
        `  - ${r.entity.padEnd(16)} inserted=${r.inserted} skipped=${r.skipped}`
      );
    }
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

if (isDirectEntrypoint(import.meta.url)) {
  main().catch((err) => {
    console.error("[seed] Failed:", err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
