import type { Prisma } from "../../src/generated/prisma/client";
import { SEED_BLOG_POSTS } from "../../src/lib/seed-data/blog";
import { SEED_PORTFOLIO_ITEMS } from "../../src/lib/seed-data/portfolio";
import { SEED_PRICING_PLANS } from "../../src/lib/seed-data/pricing";
import { SEED_TESTIMONIALS } from "../../src/lib/seed-data/testimonials";
import {
  blogPostInputSchema,
  portfolioItemInputSchema,
  pricingPlanInputSchema,
  testimonialInputSchema,
} from "../../src/lib/validation/cms";
import type { SeedContext, SeederResult } from "./types";

export async function seedPricingPlans(ctx: SeedContext): Promise<SeederResult> {
  let inserted = 0;
  let skipped = 0;

  for (const plan of SEED_PRICING_PLANS) {
    const parsed = pricingPlanInputSchema.safeParse(plan);
    if (!parsed.success) {
      throw new Error(
        `Invalid PricingPlan "${plan.slug}": ${parsed.error.issues.map((i) => i.message).join("; ")}`
      );
    }

    const existing = await ctx.prisma.pricingPlan.findUnique({
      where: { slug: plan.slug },
      select: { id: true },
    });

    if (existing) {
      skipped++;
      continue;
    }

    await ctx.prisma.pricingPlan.create({
      data: {
        ...parsed.data,
        features: parsed.data.features as Prisma.InputJsonValue,
      },
    });
    inserted++;
  }

  return { entity: "PricingPlan", inserted, skipped };
}

export async function seedPortfolioItems(ctx: SeedContext): Promise<SeederResult[]> {
  let itemInserted = 0;
  let itemSkipped = 0;
  let mediaInserted = 0;
  let mediaSkipped = 0;

  for (const item of SEED_PORTFOLIO_ITEMS) {
    const thumbnailId = item.thumbnailUrl
      ? (ctx.mediaByUrl.get(item.thumbnailUrl) ?? null)
      : null;
    const parsed = portfolioItemInputSchema.safeParse({
      slug: item.slug,
      title: item.title,
      clientName: item.clientName,
      category: item.category,
      summary: item.summary,
      challenge: item.challenge,
      solution: item.solution,
      projectUrl: item.projectUrl,
      caseStudy: item.caseStudy,
      tags: item.tags,
      isFeatured: item.isFeatured,
      sortOrder: item.sortOrder,
      status: item.status,
      thumbnailId,
    });

    if (!parsed.success) {
      throw new Error(
        `Invalid PortfolioItem "${item.slug}": ${parsed.error.issues.map((i) => i.message).join("; ")}`
      );
    }

    const existing = await ctx.prisma.portfolioItem.findUnique({
      where: { slug: item.slug },
      select: { id: true, _count: { select: { gallery: true } } },
    });

    let portfolioItemId: string;
    if (existing) {
      portfolioItemId = existing.id;
      itemSkipped++;
      mediaSkipped += existing._count.gallery;
      continue;
    }

    const resolvedMedia = item.media.map((m) => {
      const mediaAssetId = ctx.mediaByUrl.get(m.url);
      if (!mediaAssetId) {
        throw new Error(
          `Missing MediaAsset for PortfolioMedia "${m.url}" on PortfolioItem "${item.slug}".`
        );
      }
      return { ...m, mediaAssetId };
    });

    await ctx.prisma.$transaction(async (tx) => {
      const created = await tx.portfolioItem.create({
        data: {
          slug: parsed.data.slug,
          title: parsed.data.title,
          clientName: parsed.data.clientName,
          category: parsed.data.category,
          summary: parsed.data.summary,
          challenge: parsed.data.challenge,
          solution: parsed.data.solution,
          projectUrl: parsed.data.projectUrl ?? null,
          caseStudy: parsed.data.caseStudy
            ? (parsed.data.caseStudy as Prisma.InputJsonValue)
            : undefined,
          tags: parsed.data.tags,
          isFeatured: parsed.data.isFeatured,
          sortOrder: parsed.data.sortOrder,
          status: parsed.data.status,
          thumbnailId: parsed.data.thumbnailId ?? null,
        },
        select: { id: true },
      });

      for (const m of resolvedMedia) {
        await tx.portfolioMedia.create({
          data: {
            portfolioItemId: created.id,
            mediaAssetId: m.mediaAssetId,
            sortOrder: m.sortOrder,
            altText: m.altText,
            caption: m.caption,
          },
        });
      }
    });

    itemInserted++;
    mediaInserted += resolvedMedia.length;
  }

  return [
    { entity: "PortfolioItem", inserted: itemInserted, skipped: itemSkipped },
    { entity: "PortfolioMedia", inserted: mediaInserted, skipped: mediaSkipped },
  ];
}

export async function seedBlogPosts(ctx: SeedContext): Promise<SeederResult> {
  let inserted = 0;
  let skipped = 0;

  for (const post of SEED_BLOG_POSTS) {
    const coverImageId = post.coverImageUrl
      ? (ctx.mediaByUrl.get(post.coverImageUrl) ?? null)
      : null;
    const parsed = blogPostInputSchema.safeParse({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      category: post.category,
      tags: post.tags,
      isFeatured: post.isFeatured,
      readTimeMinutes: post.readTimeMinutes,
      status: post.status,
      coverImageId,
    });

    if (!parsed.success) {
      throw new Error(
        `Invalid BlogPost "${post.slug}": ${parsed.error.issues.map((i) => i.message).join("; ")}`
      );
    }

    const existing = await ctx.prisma.blogPost.findUnique({
      where: { slug: post.slug },
      select: { id: true },
    });

    if (existing) {
      skipped++;
      continue;
    }

    await ctx.prisma.blogPost.create({
      data: {
        ...parsed.data,
        content: parsed.data.content as Prisma.InputJsonValue,
        publishedAt: new Date(post.publishedAt),
      },
    });
    inserted++;
  }

  return { entity: "BlogPost", inserted, skipped };
}

export async function seedTestimonials(ctx: SeedContext): Promise<SeederResult> {
  let inserted = 0;
  let skipped = 0;

  for (const item of SEED_TESTIMONIALS) {
    const parsed = testimonialInputSchema.safeParse({
      source: item.source,
      category: item.category,
      authorName: item.authorName,
      authorRole: item.authorRole,
      companyName: item.companyName,
      authorAvatarUrl: item.authorAvatarUrl,
      rating: item.rating,
      quote: item.quote,
      status: item.status,
      isFeatured: item.isFeatured,
      sortOrder: item.sortOrder,
    });

    if (!parsed.success) {
      throw new Error(
        `Invalid Testimonial "${item.externalId}": ${parsed.error.issues.map((i) => i.message).join("; ")}`
      );
    }

    const existing = await ctx.prisma.testimonial.findUnique({
      where: { externalId: item.externalId },
      select: { id: true },
    });

    if (existing) {
      skipped++;
      continue;
    }

    await ctx.prisma.testimonial.create({
      data: {
        externalId: item.externalId,
        ...parsed.data,
      },
    });
    inserted++;
  }

  return { entity: "Testimonial", inserted, skipped };
}
