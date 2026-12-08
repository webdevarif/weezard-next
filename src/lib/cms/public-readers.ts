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
  portfolioItemInputSchema,
  pricingPlanInputSchema,
  safeAssetUrlSchema,
  testimonialInputSchema,
} from "../validation/cms";
import { validateTemplateSections } from "../validation/templates";
import { formatPricingCents } from "./pricing-format";
export {
  buildNavTree,
  DEFAULT_SITE_CHROME,
  formatCopyrightText,
  getValidatedSiteChrome,
  type PublicNavItem,
  type PublicSiteChrome,
} from "./site-chrome";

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

export interface PublicServiceSummary {
  slug: string;
  title: string;
  shortDescription: string;
  templateKey: string;
  sortOrder: number;
  heroImageUrl: string | null;
}

export interface PublicBlogPostResult extends SeedBlogPost {
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
}

function toPublicBlogPost(post: SeedBlogPost): PublicBlogPostResult {
  return {
    ...post,
    seoTitle: null,
    seoDescription: null,
    updatedAt: post.publishedAt,
  };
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

function getStaticServicesFallback(): PublicServiceSummary[] {
  return [...SEED_SERVICES]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((s) => ({
      slug: s.slug,
      title: s.title,
      shortDescription: s.shortDescription,
      templateKey: s.templateKey,
      sortOrder: s.sortOrder,
      heroImageUrl: s.heroImageUrl,
    }));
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

    let validatedOgImageUrl: string | null = null;
    if (row.ogImageUrl != null) {
      const ogParsed = safeAssetUrlSchema.safeParse(row.ogImageUrl);
      if (!ogParsed.success) {
        console.error(
          `[cms] Zod validation failed for Page "${slug}" ogImageUrl:`,
          ogParsed.error.issues.map((i) => i.message).join("; ")
        );
        return getStaticPageFallback(slug);
      }
      validatedOgImageUrl = ogParsed.data;
    }

    return {
      slug: row.slug,
      title: row.title,
      templateKey: row.template.key,
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
      ogImageUrl: validatedOgImageUrl,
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

    let validatedHeroImageUrl: string | null = null;
    if (row.heroImage?.secureUrl != null) {
      const heroParsed = safeAssetUrlSchema.safeParse(row.heroImage.secureUrl);
      if (!heroParsed.success) {
        console.error(
          `[cms] Zod validation failed for Service "${slug}" heroImageUrl:`,
          heroParsed.error.issues.map((i) => i.message).join("; ")
        );
        return getStaticServiceFallback(slug);
      }
      validatedHeroImageUrl = heroParsed.data;
    }

    return {
      slug: row.slug,
      title: row.title,
      shortDescription: row.shortDescription,
      templateKey: row.template.key,
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
      heroImageUrl: validatedHeroImageUrl,
      sections: validation.data,
    };
  } catch (err) {
    console.error(`[cms] DB read failed for Service "${slug}":`, err);
    return getStaticServiceFallback(slug);
  }
}

/**
 * Reads all published Services ordered by `sortOrder asc, createdAt asc`.
 * Falls back to static SEED_SERVICES only when the Service table is unseeded, all published rows fail validation, or DB errors occur.
 * Returns `[]` when DB services exist and none are `PUBLISHED`.
 */
export async function getValidatedServices(): Promise<PublicServiceSummary[]> {
  try {
    const anyService = await prisma.service.findFirst({ select: { id: true } });
    if (!anyService) {
      return getStaticServicesFallback();
    }

    const rows = await prisma.service.findMany({
      where: { status: "PUBLISHED" },
      select: {
        slug: true,
        title: true,
        shortDescription: true,
        sortOrder: true,
        template: { select: { key: true } },
        heroImage: { select: { secureUrl: true } },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    if (rows.length === 0) {
      return [];
    }

    const valid: PublicServiceSummary[] = [];
    for (const row of rows) {
      let validatedHeroImageUrl: string | null = null;
      if (row.heroImage?.secureUrl != null) {
        const heroParsed = safeAssetUrlSchema.safeParse(row.heroImage.secureUrl);
        if (!heroParsed.success) {
          console.error(
            `[cms] Zod validation failed for Service "${row.slug}" heroImageUrl:`,
            heroParsed.error.issues.map((i) => i.message).join("; ")
          );
          continue;
        }
        validatedHeroImageUrl = heroParsed.data;
      }

      if (
        !row.slug?.trim() ||
        !row.title?.trim() ||
        !row.shortDescription?.trim() ||
        !row.template?.key?.trim()
      ) {
        console.error(
          `[cms] Validation failed for Service "${row.slug}": missing required summary fields`
        );
        continue;
      }

      valid.push({
        slug: row.slug,
        title: row.title,
        shortDescription: row.shortDescription,
        templateKey: row.template.key,
        sortOrder: row.sortOrder,
        heroImageUrl: validatedHeroImageUrl,
      });
    }

    if (valid.length === 0) {
      return getStaticServicesFallback();
    }

    return valid;
  } catch (err) {
    console.error("[cms] DB read failed for Services:", err);
    return getStaticServicesFallback();
  }
}

/**
 * Reads all published BlogPosts validated with Zod, falling back to static posts if unseeded or failing.
 */
export async function getValidatedBlogPosts(options?: {
  category?: string;
  featuredOnly?: boolean;
}): Promise<PublicBlogPostResult[]> {
  try {
    const anyPost = await prisma.blogPost.findFirst({ select: { id: true } });
    if (!anyPost) {
      return filterStaticBlogs(options);
    }

    const rows = await prisma.blogPost.findMany({
      where: {
        status: "PUBLISHED",
        ...(options?.category
          ? { category: { equals: options.category, mode: "insensitive" } }
          : {}),
        ...(options?.featuredOnly ? { isFeatured: true } : {}),
      },
      include: { coverImage: { select: { secureUrl: true } } },
      orderBy: [
        { isFeatured: "desc" },
        { publishedAt: "desc" },
        { createdAt: "desc" },
      ],
    });

    const valid: PublicBlogPostResult[] = [];
    for (const row of rows) {
      const parsed = blogContentSchema.safeParse(row.content);
      if (!parsed.success) {
        console.error(
          `[cms] Zod validation failed for BlogPost "${row.slug}":`,
          parsed.error.issues.map((i) => i.message).join("; ")
        );
        continue;
      }

      let validatedCoverImageUrl: string | null = null;
      if (row.coverImage?.secureUrl != null) {
        const coverParsed = safeAssetUrlSchema.safeParse(
          row.coverImage.secureUrl
        );
        if (!coverParsed.success) {
          console.error(
            `[cms] Zod validation failed for BlogPost "${row.slug}" coverImageUrl:`,
            coverParsed.error.issues.map((i) => i.message).join("; ")
          );
          continue;
        }
        validatedCoverImageUrl = coverParsed.data;
      }

      const publishedIso = (row.publishedAt ?? row.createdAt).toISOString();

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
        coverImageUrl: validatedCoverImageUrl,
        seoTitle: row.seoTitle ?? null,
        seoDescription: row.seoDescription ?? null,
        publishedAt: publishedIso,
        updatedAt: (row.updatedAt ?? row.publishedAt ?? row.createdAt).toISOString(),
      });
    }

    if (rows.length > 0 && valid.length === 0) {
      return filterStaticBlogs(options);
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
}): PublicBlogPostResult[] {
  const normalizedCategory = options?.category?.trim().toLowerCase();
  return SEED_BLOG_POSTS.filter((p) => {
    if (normalizedCategory && p.category.toLowerCase() !== normalizedCategory) {
      return false;
    }
    if (options?.featuredOnly && !p.isFeatured) return false;
    return true;
  }).map(toPublicBlogPost);
}

export async function getValidatedBlogPostBySlug(
  slug: string
): Promise<PublicBlogPostResult | null> {
  const staticFallback = () => {
    const match = SEED_BLOG_POSTS.find((p) => p.slug === slug);
    return match ? toPublicBlogPost(match) : null;
  };

  try {
    const row = await prisma.blogPost.findUnique({
      where: { slug },
      include: { coverImage: { select: { secureUrl: true } } },
    });

    if (!row) {
      return staticFallback();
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
      return staticFallback();
    }

    let validatedCoverImageUrl: string | null = null;
    if (row.coverImage?.secureUrl != null) {
      const coverParsed = safeAssetUrlSchema.safeParse(
        row.coverImage.secureUrl
      );
      if (!coverParsed.success) {
        console.error(
          `[cms] Zod validation failed for BlogPost "${slug}" coverImageUrl:`,
          coverParsed.error.issues.map((i) => i.message).join("; ")
        );
        return staticFallback();
      }
      validatedCoverImageUrl = coverParsed.data;
    }

    const publishedIso = (row.publishedAt ?? row.createdAt).toISOString();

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
      coverImageUrl: validatedCoverImageUrl,
      seoTitle: row.seoTitle ?? null,
      seoDescription: row.seoDescription ?? null,
      publishedAt: publishedIso,
      updatedAt: (row.updatedAt ?? row.publishedAt ?? row.createdAt).toISOString(),
    };
  } catch (err) {
    console.error(`[cms] DB read failed for BlogPost "${slug}":`, err);
    return staticFallback();
  }
}

/**
 * Reads published PricingPlans ordered by `sortOrder asc, createdAt asc`, falling back to static tiers on DB or Zod failure.
 */
export async function getValidatedPricingPlans(): Promise<SeedPricingPlan[]> {
  try {
    const anyPlan = await prisma.pricingPlan.findFirst({ select: { id: true } });
    if (!anyPlan) {
      return SEED_PRICING_PLANS;
    }

    const rows = await prisma.pricingPlan.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    if (rows.length === 0) {
      return [];
    }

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

      const trimmedBadge = parsed.data.badge?.trim() ?? "";
      const trimmedPriceDisplay = parsed.data.priceDisplay?.trim() ?? "";

      valid.push({
        slug: parsed.data.slug,
        name: parsed.data.name,
        badge: trimmedBadge.length > 0 ? trimmedBadge : null,
        description: parsed.data.description,
        monthlyCents: parsed.data.monthlyCents,
        yearlyCents: parsed.data.yearlyCents ?? null,
        isStartingPrice: parsed.data.isStartingPrice,
        priceDisplay:
          trimmedPriceDisplay.length > 0
            ? trimmedPriceDisplay
            : formatPricingCents(
                parsed.data.monthlyCents,
                parsed.data.currency,
                parsed.data.isStartingPrice
              ),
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

    if (valid.length === 0) {
      return SEED_PRICING_PLANS;
    }

    return valid;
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
    const anyItem = await prisma.portfolioItem.findFirst({ select: { id: true } });
    if (!anyItem) {
      return filterStaticPortfolio(options);
    }

    const rows = await prisma.portfolioItem.findMany({
      where: {
        status: "PUBLISHED",
        ...(options?.category
          ? { category: { equals: options.category, mode: "insensitive" } }
          : {}),
        ...(options?.featuredOnly ? { isFeatured: true } : {}),
      },
      include: {
        thumbnail: { select: { secureUrl: true } },
        gallery: {
          orderBy: { sortOrder: "asc" },
          include: { mediaAsset: { select: { secureUrl: true } } },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    if (rows.length === 0) {
      return [];
    }

    const valid: SeedPortfolioItem[] = [];
    for (const row of rows) {
      const parsed = portfolioItemInputSchema.safeParse({
        slug: row.slug,
        title: row.title,
        clientName: row.clientName,
        category: row.category,
        summary: row.summary,
        challenge: row.challenge,
        solution: row.solution,
        projectUrl: row.projectUrl ?? null,
        caseStudy: row.caseStudy ?? null,
        tags: row.tags,
        isFeatured: row.isFeatured,
        sortOrder: row.sortOrder,
        status: "PUBLISHED",
        thumbnailId: row.thumbnailId ?? null,
      });

      if (!parsed.success) {
        console.error(
          `[cms] Zod validation failed for PortfolioItem "${row.slug}":`,
          parsed.error.issues.map((i) => i.message).join("; ")
        );
        continue;
      }

      let validatedThumbnailUrl: string | null = null;
      if (row.thumbnail?.secureUrl != null) {
        const thumbParsed = safeAssetUrlSchema.safeParse(
          row.thumbnail.secureUrl
        );
        if (!thumbParsed.success) {
          console.error(
            `[cms] Zod validation failed for PortfolioItem "${row.slug}" thumbnailUrl:`,
            thumbParsed.error.issues.map((i) => i.message).join("; ")
          );
          continue;
        }
        validatedThumbnailUrl = thumbParsed.data;
      }

      const validatedMedia: SeedPortfolioItem["media"] = [];
      let hasInvalidMedia = false;
      for (const m of row.gallery) {
        const mediaParsed = safeAssetUrlSchema.safeParse(
          m.mediaAsset?.secureUrl
        );
        if (!mediaParsed.success) {
          console.error(
            `[cms] Zod validation failed for PortfolioItem "${row.slug}" gallery mediaUrl:`,
            mediaParsed.error.issues.map((i) => i.message).join("; ")
          );
          hasInvalidMedia = true;
          break;
        }
        validatedMedia.push({
          url: mediaParsed.data,
          altText: m.altText ?? "",
          caption: m.caption,
          sortOrder: m.sortOrder,
        });
      }

      if (hasInvalidMedia) {
        continue;
      }

      valid.push({
        slug: parsed.data.slug,
        title: parsed.data.title,
        clientName: parsed.data.clientName,
        category: parsed.data.category,
        summary: parsed.data.summary,
        challenge: parsed.data.challenge,
        solution: parsed.data.solution,
        projectUrl: parsed.data.projectUrl ?? null,
        caseStudy: parsed.data.caseStudy ?? null,
        tags: parsed.data.tags,
        isFeatured: parsed.data.isFeatured,
        sortOrder: parsed.data.sortOrder,
        status: "PUBLISHED",
        thumbnailUrl: validatedThumbnailUrl,
        media: validatedMedia,
      });
    }

    if (rows.length > 0 && valid.length === 0) {
      return filterStaticPortfolio(options);
    }

    return valid;
  } catch (err) {
    console.error("[cms] DB read failed for PortfolioItems:", err);
    return filterStaticPortfolio(options);
  }
}

function filterStaticPortfolio(options?: {
  category?: string;
  featuredOnly?: boolean;
}): SeedPortfolioItem[] {
  const normalizedCategory = options?.category?.trim().toLowerCase();
  return SEED_PORTFOLIO_ITEMS.filter((item) => {
    if (
      normalizedCategory &&
      item.category.toLowerCase() !== normalizedCategory
    ) {
      return false;
    }
    if (options?.featuredOnly && !item.isFeatured) return false;
    return true;
  });
}

export async function getValidatedPortfolioItemBySlug(
  slug: string
): Promise<SeedPortfolioItem | null> {
  const staticFallback = () =>
    SEED_PORTFOLIO_ITEMS.find((i) => i.slug === slug) ?? null;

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
      return staticFallback();
    }

    if (row.status !== "PUBLISHED") {
      return null;
    }

    const parsed = portfolioItemInputSchema.safeParse({
      slug: row.slug,
      title: row.title,
      clientName: row.clientName,
      category: row.category,
      summary: row.summary,
      challenge: row.challenge,
      solution: row.solution,
      projectUrl: row.projectUrl ?? null,
      caseStudy: row.caseStudy ?? null,
      tags: row.tags,
      isFeatured: row.isFeatured,
      sortOrder: row.sortOrder,
      status: row.status,
      thumbnailId: row.thumbnailId ?? null,
    });

    if (!parsed.success) {
      console.error(
        `[cms] Zod validation failed for PortfolioItem "${slug}":`,
        parsed.error.issues.map((i) => i.message).join("; ")
      );
      return staticFallback();
    }

    let validatedThumbnailUrl: string | null = null;
    if (row.thumbnail?.secureUrl != null) {
      const thumbParsed = safeAssetUrlSchema.safeParse(row.thumbnail.secureUrl);
      if (!thumbParsed.success) {
        console.error(
          `[cms] Zod validation failed for PortfolioItem "${slug}" thumbnailUrl:`,
          thumbParsed.error.issues.map((i) => i.message).join("; ")
        );
        return staticFallback();
      }
      validatedThumbnailUrl = thumbParsed.data;
    }

    const validatedMedia: SeedPortfolioItem["media"] = [];
    for (const m of row.gallery) {
      const mediaParsed = safeAssetUrlSchema.safeParse(m.mediaAsset?.secureUrl);
      if (!mediaParsed.success) {
        console.error(
          `[cms] Zod validation failed for PortfolioItem "${slug}" gallery mediaUrl:`,
          mediaParsed.error.issues.map((i) => i.message).join("; ")
        );
        return staticFallback();
      }
      validatedMedia.push({
        url: mediaParsed.data,
        altText: m.altText ?? "",
        caption: m.caption,
        sortOrder: m.sortOrder,
      });
    }

    return {
      slug: parsed.data.slug,
      title: parsed.data.title,
      clientName: parsed.data.clientName,
      category: parsed.data.category,
      summary: parsed.data.summary,
      challenge: parsed.data.challenge,
      solution: parsed.data.solution,
      projectUrl: parsed.data.projectUrl ?? null,
      caseStudy: parsed.data.caseStudy ?? null,
      tags: parsed.data.tags,
      isFeatured: parsed.data.isFeatured,
      sortOrder: parsed.data.sortOrder,
      status: "PUBLISHED",
      thumbnailUrl: validatedThumbnailUrl,
      media: validatedMedia,
    };
  } catch (err) {
    console.error(`[cms] DB read failed for PortfolioItem "${slug}":`, err);
    return staticFallback();
  }
}

/**
 * Reads approved Testimonials validated with Zod, falling back on DB error or unseeded DB.
 * Returns `[]` when DB rows exist and none are `APPROVED` or match filters.
 */
export async function getValidatedTestimonials(options?: {
  category?: string;
  featuredOnly?: boolean;
}): Promise<SeedTestimonial[]> {
  try {
    const anyTestimonial = await prisma.testimonial.findFirst({ select: { id: true } });
    if (!anyTestimonial) {
      return filterStaticTestimonials(options);
    }

    const trimmedCategory = options?.category?.trim();

    const rows = await prisma.testimonial.findMany({
      where: {
        status: "APPROVED",
        ...(trimmedCategory
          ? { category: { equals: trimmedCategory, mode: "insensitive" } }
          : {}),
        ...(options?.featuredOnly ? { isFeatured: true } : {}),
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    if (rows.length === 0) {
      return [];
    }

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
        source: parsed.data.source,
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

    if (rows.length > 0 && valid.length === 0) {
      return filterStaticTestimonials(options);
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
  const normalizedCategory = options?.category?.trim().toLowerCase();
  return SEED_TESTIMONIALS.filter((t) => {
    if (normalizedCategory && t.category.toLowerCase() !== normalizedCategory) {
      return false;
    }
    if (options?.featuredOnly && !t.isFeatured) return false;
    return true;
  });
}
