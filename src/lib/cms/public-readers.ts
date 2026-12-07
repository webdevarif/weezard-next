import { prisma } from "../db/prisma";
import {
  SEED_BLOG_POSTS,
  SEED_PAGES,
  SEED_PORTFOLIO_ITEMS,
  SEED_PRICING_PLANS,
  SEED_SERVICES,
  SEED_TESTIMONIALS,
  type SeedBlogPost,
  type SeedPage,
  type SeedPortfolioItem,
  type SeedPricingPlan,
  type SeedService,
  type SeedTestimonial,
} from "../seed-data";
import {
  blogContentSchema,
  portfolioCaseStudySchema,
  pricingPlanInputSchema,
  testimonialInputSchema,
} from "../validation/cms";
import { validateTemplateSections } from "../validation/templates";

export interface PublicPageResult {
  slug: string;
  title: string;
  templateKey: string;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImageUrl: string | null;
  sections: Record<string, unknown>;
}

export interface PublicServiceResult {
  slug: string;
  title: string;
  shortDescription: string;
  templateKey: string;
  seoTitle: string | null;
  seoDescription: string | null;
  heroImageUrl: string | null;
  sections: Record<string, unknown>;
}

function getStaticPageFallback(slug: string): PublicPageResult | null {
  const match: SeedPage | undefined = SEED_PAGES.find((p) => p.slug === slug);
  if (!match) return null;
  return {
    slug: match.slug,
    title: match.title,
    templateKey: match.templateKey,
    seoTitle: match.seoTitle,
    seoDescription: match.seoDescription,
    ogImageUrl: match.ogImageUrl,
    sections: match.sections,
  };
}

function getStaticServiceFallback(slug: string): PublicServiceResult | null {
  const match: SeedService | undefined = SEED_SERVICES.find((s) => s.slug === slug);
  if (!match) return null;
  return {
    slug: match.slug,
    title: match.title,
    shortDescription: match.shortDescription,
    templateKey: match.templateKey,
    seoTitle: match.seoTitle,
    seoDescription: match.seoDescription,
    heroImageUrl: match.heroImageUrl,
    sections: match.sections,
  };
}

/**
 * Reads a public Page by slug and validates its sections with Zod.
 * Returns null if intentionally DRAFT/ARCHIVED; falls back to static data on DB or Zod error.
 */
export async function getValidatedPageBySlug(
  slug: string
): Promise<PublicPageResult | null> {
  try {
    const row = await prisma.page.findUnique({
      where: { slug },
      include: { template: { select: { key: true } } },
    });

    if (!row) {
      return getStaticPageFallback(slug);
    }

    if (row.status !== "PUBLISHED") {
      return null;
    }

    const validation = validateTemplateSections(row.template.key, row.sections);
    if (!validation.success) {
      console.error(
        `[cms] Zod validation failed for Page "${slug}": ${validation.error}`
      );
      return getStaticPageFallback(slug);
    }

    return {
      slug: row.slug,
      title: row.title,
      templateKey: row.template.key,
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
      ogImageUrl: row.ogImageUrl,
      sections: validation.data,
    };
  } catch (err) {
    console.error(`[cms] DB read failed for Page "${slug}":`, err);
    return getStaticPageFallback(slug);
  }
}

/**
 * Reads a public Service by slug and validates its sections with Zod.
 * Returns null if intentionally DRAFT/ARCHIVED; falls back to static data on DB or Zod error.
 */
export async function getValidatedServiceBySlug(
  slug: string
): Promise<PublicServiceResult | null> {
  try {
    const row = await prisma.service.findUnique({
      where: { slug },
      include: {
        template: { select: { key: true } },
        heroImage: { select: { secureUrl: true } },
      },
    });

    if (!row) {
      return getStaticServiceFallback(slug);
    }

    if (row.status !== "PUBLISHED") {
      return null;
    }

    const validation = validateTemplateSections(row.template.key, row.sections);
    if (!validation.success) {
      console.error(
        `[cms] Zod validation failed for Service "${slug}": ${validation.error}`
      );
      return getStaticServiceFallback(slug);
    }

    return {
      slug: row.slug,
      title: row.title,
      shortDescription: row.shortDescription,
      templateKey: row.template.key,
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
      heroImageUrl: row.heroImage?.secureUrl ?? getStaticServiceFallback(slug)?.heroImageUrl ?? null,
      sections: validation.data,
    };
  } catch (err) {
    console.error(`[cms] DB read failed for Service "${slug}":`, err);
    return getStaticServiceFallback(slug);
  }
}

/**
 * Reads all published BlogPosts validated with Zod, falling back to static posts if unseeded or failing.
 */
export async function getValidatedBlogPosts(options?: {
  category?: string;
  featuredOnly?: boolean;
}): Promise<SeedBlogPost[]> {
  try {
    const totalCount = await prisma.blogPost.count();
    if (totalCount === 0) {
      return filterStaticBlogs(options);
    }

    const rows = await prisma.blogPost.findMany({
      where: {
        status: "PUBLISHED",
        ...(options?.category ? { category: options.category } : {}),
        ...(options?.featuredOnly ? { isFeatured: true } : {}),
      },
      include: { coverImage: { select: { secureUrl: true } } },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
    });

    const valid: SeedBlogPost[] = [];
    for (const row of rows) {
      const parsed = blogContentSchema.safeParse(row.content);
      if (!parsed.success) {
        console.error(
          `[cms] Zod validation failed for BlogPost "${row.slug}":`,
          parsed.error.issues.map((i) => i.message).join("; ")
        );
        continue;
      }

      valid.push({
        slug: row.slug,
        title: row.title,
        excerpt: row.excerpt,
        content: parsed.data,
        category: row.category,
        tags: row.tags,
        isFeatured: row.isFeatured,
        readTimeMinutes: row.readTimeMinutes,
        status: "PUBLISHED",
        coverImageUrl: row.coverImage?.secureUrl ?? "/seed-assets/blog/cards/blog_0.webp",
        publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
      });
    }

    return valid;
  } catch (err) {
    console.error("[cms] DB read failed for BlogPosts:", err);
    return filterStaticBlogs(options);
  }
}

function filterStaticBlogs(options?: {
  category?: string;
  featuredOnly?: boolean;
}): SeedBlogPost[] {
  return SEED_BLOG_POSTS.filter((p) => {
    if (options?.category && p.category !== options.category) return false;
    if (options?.featuredOnly && !p.isFeatured) return false;
    return true;
  });
}

export async function getValidatedBlogPostBySlug(
  slug: string
): Promise<SeedBlogPost | null> {
  try {
    const row = await prisma.blogPost.findUnique({
      where: { slug },
      include: { coverImage: { select: { secureUrl: true } } },
    });

    if (!row) {
      return SEED_BLOG_POSTS.find((p) => p.slug === slug) ?? null;
    }

    if (row.status !== "PUBLISHED") {
      return null;
    }

    const parsed = blogContentSchema.safeParse(row.content);
    if (!parsed.success) {
      console.error(
        `[cms] Zod validation failed for BlogPost "${slug}":`,
        parsed.error.issues.map((i) => i.message).join("; ")
      );
      return SEED_BLOG_POSTS.find((p) => p.slug === slug) ?? null;
    }

    return {
      slug: row.slug,
      title: row.title,
      excerpt: row.excerpt,
      content: parsed.data,
      category: row.category,
      tags: row.tags,
      isFeatured: row.isFeatured,
      readTimeMinutes: row.readTimeMinutes,
      status: "PUBLISHED",
      coverImageUrl: row.coverImage?.secureUrl ?? "/seed-assets/blog/cards/blog_0.webp",
      publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
    };
  } catch (err) {
    console.error(`[cms] DB read failed for BlogPost "${slug}":`, err);
    return SEED_BLOG_POSTS.find((p) => p.slug === slug) ?? null;
  }
}

/**
 * Reads published PricingPlans ordered by sortOrder, falling back to static tiers on DB or Zod failure.
 */
export async function getValidatedPricingPlans(): Promise<SeedPricingPlan[]> {
  try {
    const totalCount = await prisma.pricingPlan.count();
    if (totalCount === 0) {
      return SEED_PRICING_PLANS;
    }

    const rows = await prisma.pricingPlan.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
    });

    const valid: SeedPricingPlan[] = [];
    for (const row of rows) {
      const parsed = pricingPlanInputSchema.safeParse({
        slug: row.slug,
        name: row.name,
        badge: row.badge,
        description: row.description,
        monthlyCents: row.monthlyCents,
        yearlyCents: row.yearlyCents,
        isStartingPrice: row.isStartingPrice,
        priceDisplay: row.priceDisplay,
        currency: row.currency,
        billingLabel: row.billingLabel,
        features: row.features,
        ctaLabel: row.ctaLabel,
        ctaHref: row.ctaHref,
        isHighlighted: row.isHighlighted,
        sortOrder: row.sortOrder,
        status: row.status,
      });

      if (!parsed.success) {
        console.error(
          `[cms] Zod validation failed for PricingPlan "${row.slug}":`,
          parsed.error.issues.map((i) => i.message).join("; ")
        );
        continue;
      }

      valid.push({
        slug: parsed.data.slug,
        name: parsed.data.name,
        badge: parsed.data.badge ?? null,
        description: parsed.data.description,
        monthlyCents: parsed.data.monthlyCents,
        yearlyCents: parsed.data.yearlyCents ?? null,
        isStartingPrice: parsed.data.isStartingPrice,
        priceDisplay:
          parsed.data.priceDisplay ??
          `$${Math.round(parsed.data.monthlyCents / 100)}${parsed.data.isStartingPrice ? "+" : ""}`,
        currency: parsed.data.currency,
        billingLabel: parsed.data.billingLabel,
        features: parsed.data.features,
        ctaLabel: parsed.data.ctaLabel,
        ctaHref: parsed.data.ctaHref,
        isHighlighted: parsed.data.isHighlighted,
        sortOrder: parsed.data.sortOrder,
        status: "PUBLISHED",
      });
    }

    return valid.length > 0 ? valid : SEED_PRICING_PLANS;
  } catch (err) {
    console.error("[cms] DB read failed for PricingPlans:", err);
    return SEED_PRICING_PLANS;
  }
}

/**
 * Reads published PortfolioItems with ordered media, falling back on DB error or unseeded DB.
 */
export async function getValidatedPortfolioItems(options?: {
  category?: string;
  featuredOnly?: boolean;
}): Promise<SeedPortfolioItem[]> {
  try {
    const totalCount = await prisma.portfolioItem.count();
    if (totalCount === 0) {
      return filterStaticPortfolio(options);
    }

    const rows = await prisma.portfolioItem.findMany({
      where: {
        status: "PUBLISHED",
        ...(options?.category ? { category: options.category } : {}),
        ...(options?.featuredOnly ? { isFeatured: true } : {}),
      },
      include: {
        thumbnail: { select: { secureUrl: true } },
        gallery: {
          orderBy: { sortOrder: "asc" },
          include: { mediaAsset: { select: { secureUrl: true } } },
        },
      },
      orderBy: { sortOrder: "asc" },
    });

    return rows.map((row) => {
      const parsedCaseStudy = row.caseStudy
        ? portfolioCaseStudySchema.safeParse(row.caseStudy)
        : null;

      return {
        slug: row.slug,
        title: row.title,
        clientName: row.clientName,
        category: row.category,
        summary: row.summary,
        challenge: row.challenge,
        solution: row.solution,
        projectUrl: row.projectUrl,
        caseStudy:
          parsedCaseStudy && parsedCaseStudy.success ? parsedCaseStudy.data : null,
        tags: row.tags,
        isFeatured: row.isFeatured,
        sortOrder: row.sortOrder,
        status: "PUBLISHED",
        thumbnailUrl:
          row.thumbnail?.secureUrl ?? "/seed-assets/portfolio/grid/project-1.webp",
        media: row.gallery.map((m) => ({
          url: m.mediaAsset.secureUrl,
          altText: m.altText ?? "",
          caption: m.caption,
          sortOrder: m.sortOrder,
        })),
      };
    });
  } catch (err) {
    console.error("[cms] DB read failed for PortfolioItems:", err);
    return filterStaticPortfolio(options);
  }
}

function filterStaticPortfolio(options?: {
  category?: string;
  featuredOnly?: boolean;
}): SeedPortfolioItem[] {
  return SEED_PORTFOLIO_ITEMS.filter((item) => {
    if (options?.category && item.category !== options.category) return false;
    if (options?.featuredOnly && !item.isFeatured) return false;
    return true;
  });
}

export async function getValidatedPortfolioItemBySlug(
  slug: string
): Promise<SeedPortfolioItem | null> {
  try {
    const row = await prisma.portfolioItem.findUnique({
      where: { slug },
      include: {
        thumbnail: { select: { secureUrl: true } },
        gallery: {
          orderBy: { sortOrder: "asc" },
          include: { mediaAsset: { select: { secureUrl: true } } },
        },
      },
    });

    if (!row) {
      return SEED_PORTFOLIO_ITEMS.find((i) => i.slug === slug) ?? null;
    }

    if (row.status !== "PUBLISHED") {
      return null;
    }

    const parsedCaseStudy = row.caseStudy
      ? portfolioCaseStudySchema.safeParse(row.caseStudy)
      : null;

    if (parsedCaseStudy && !parsedCaseStudy.success) {
      console.error(
        `[cms] Zod validation failed for PortfolioItem "${slug}":`,
        parsedCaseStudy.error.issues.map((i) => i.message).join("; ")
      );
      return SEED_PORTFOLIO_ITEMS.find((i) => i.slug === slug) ?? null;
    }

    return {
      slug: row.slug,
      title: row.title,
      clientName: row.clientName,
      category: row.category,
      summary: row.summary,
      challenge: row.challenge,
      solution: row.solution,
      projectUrl: row.projectUrl,
      caseStudy: parsedCaseStudy ? parsedCaseStudy.data : null,
      tags: row.tags,
      isFeatured: row.isFeatured,
      sortOrder: row.sortOrder,
      status: "PUBLISHED",
      thumbnailUrl:
        row.thumbnail?.secureUrl ?? "/seed-assets/portfolio/grid/project-1.webp",
      media: row.gallery.map((m) => ({
        url: m.mediaAsset.secureUrl,
        altText: m.altText ?? "",
        caption: m.caption,
        sortOrder: m.sortOrder,
      })),
    };
  } catch (err) {
    console.error(`[cms] DB read failed for PortfolioItem "${slug}":`, err);
    return SEED_PORTFOLIO_ITEMS.find((i) => i.slug === slug) ?? null;
  }
}

/**
 * Reads approved Testimonials validated with Zod, falling back on DB error or unseeded DB.
 */
export async function getValidatedTestimonials(options?: {
  category?: string;
  featuredOnly?: boolean;
}): Promise<SeedTestimonial[]> {
  try {
    const totalCount = await prisma.testimonial.count();
    if (totalCount === 0) {
      return filterStaticTestimonials(options);
    }

    const rows = await prisma.testimonial.findMany({
      where: {
        status: "APPROVED",
        ...(options?.category ? { category: options.category } : {}),
        ...(options?.featuredOnly ? { isFeatured: true } : {}),
      },
      orderBy: { sortOrder: "asc" },
    });

    const valid: SeedTestimonial[] = [];
    for (const row of rows) {
      const parsed = testimonialInputSchema.safeParse({
        source: row.source,
        category: row.category,
        authorName: row.authorName,
        authorRole: row.authorRole,
        companyName: row.companyName,
        authorAvatarUrl: row.authorAvatarUrl,
        rating: row.rating,
        quote: row.quote,
        status: row.status,
        isFeatured: row.isFeatured,
        sortOrder: row.sortOrder,
      });

      if (!parsed.success) {
        console.error(
          `[cms] Zod validation failed for Testimonial "${row.id}":`,
          parsed.error.issues.map((i) => i.message).join("; ")
        );
        continue;
      }

      valid.push({
        externalId: row.externalId ?? row.id,
        source: "MANUAL",
        category: parsed.data.category,
        authorName: parsed.data.authorName,
        authorRole: parsed.data.authorRole ?? null,
        companyName: parsed.data.companyName ?? null,
        authorAvatarUrl: parsed.data.authorAvatarUrl ?? null,
        rating: parsed.data.rating,
        quote: parsed.data.quote,
        status: "APPROVED",
        isFeatured: parsed.data.isFeatured,
        sortOrder: parsed.data.sortOrder,
      });
    }

    return valid;
  } catch (err) {
    console.error("[cms] DB read failed for Testimonials:", err);
    return filterStaticTestimonials(options);
  }
}

function filterStaticTestimonials(options?: {
  category?: string;
  featuredOnly?: boolean;
}): SeedTestimonial[] {
  return SEED_TESTIMONIALS.filter((t) => {
    if (options?.category && t.category !== options.category) return false;
    if (options?.featuredOnly && !t.isFeatured) return false;
    return true;
  });
}
