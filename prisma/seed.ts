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
import { seedPages } from "./seeders/pages";
import { seedServices } from "./seeders/services";
import type { SeedContext, SeederResult } from "./seeders/types";

// Load .env.local first (Next.js convention), then fall back to .env
dotenv.config({ path: ".env.local" });
dotenv.config();

async function resetSeededCmsTables(prisma: PrismaClient): Promise<void> {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_PRODUCTION_SEED_RESET !== "true"
  ) {
    throw new Error(
      "Refusing to run --force-reset in production without ALLOW_PRODUCTION_SEED_RESET=true."
    );
  }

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

  if (
    forceReset &&
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_PRODUCTION_SEED_RESET !== "true"
  ) {
    throw new Error(
      "Refusing to run --force-reset in production without ALLOW_PRODUCTION_SEED_RESET=true."
    );
  }

  const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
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

main().catch((err) => {
  console.error("[seed] Failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
