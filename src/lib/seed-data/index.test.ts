import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  blogContentSchema,
  blogPostInputSchema,
  pageInputSchema,
  portfolioItemInputSchema,
  pricingPlanInputSchema,
  serviceInputSchema,
  testimonialInputSchema,
} from "../validation/cms";
import {
  PAGE_TEMPLATE_KEYS,
  SERVICE_TEMPLATE_KEYS,
  validateTemplateSections,
} from "../validation/templates";
import {
  SEED_BLOG_POSTS,
  SEED_PAGES,
  SEED_PAGE_TEMPLATES,
  SEED_PORTFOLIO_ITEMS,
  SEED_PRICING_PLANS,
  SEED_SERVICES,
  SEED_SERVICE_TEMPLATES,
  SEED_TESTIMONIALS,
} from "./index";

function collectLocalAssetPaths(value: unknown, out: Set<string>): void {
  if (typeof value === "string") {
    if (
      value.startsWith("/seed-assets/") ||
      (value.startsWith("/services/") &&
        /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(value))
    ) {
      out.add(value);
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectLocalAssetPaths(item, out);
    }
    return;
  }
  if (value && typeof value === "object") {
    for (const v of Object.values(value)) {
      collectLocalAssetPaths(v, out);
    }
  }
}

describe("Spec 0002 static seed data & asset integrity (AC-1, AC-4)", () => {
  it("provides all 8 PageTemplates and 8 PUBLISHED Pages passing Zod validation", () => {
    expect(SEED_PAGE_TEMPLATES).toHaveLength(8);
    expect(SEED_PAGES).toHaveLength(8);

    const templateKeys = SEED_PAGE_TEMPLATES.map((t) => t.key);
    expect(templateKeys).toEqual([...PAGE_TEMPLATE_KEYS]);

    const pageSlugs = SEED_PAGES.map((p) => p.slug);
    expect(new Set(pageSlugs).size).toBe(8);
    expect(pageSlugs).toEqual([...PAGE_TEMPLATE_KEYS]);

    for (const tpl of SEED_PAGE_TEMPLATES) {
      const res = validateTemplateSections(tpl.key, tpl.defaultSections);
      expect(res.success, `PageTemplate "${tpl.key}" failed validation`).toBe(
        true
      );
    }

    for (const page of SEED_PAGES) {
      expect(page.status).toBe("PUBLISHED");
      const sectionCheck = validateTemplateSections(
        page.templateKey,
        page.sections
      );
      expect(
        sectionCheck.success,
        `Page "${page.slug}" sections failed validation`
      ).toBe(true);

      const entityCheck = pageInputSchema.safeParse({
        slug: page.slug,
        title: page.title,
        status: page.status,
        templateId: "tpl_id",
        sections: page.sections,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
        ogImageUrl: page.ogImageUrl,
      });
      expect(entityCheck.success, `Page "${page.slug}" entity invalid`).toBe(
        true
      );
    }
  });

  it("provides the 3 canonical ServiceTemplates and Services (no website-development) passing Zod validation", () => {
    expect(SEED_SERVICE_TEMPLATES).toHaveLength(3);
    expect(SEED_SERVICES).toHaveLength(3);

    expect(SEED_SERVICE_TEMPLATES.map((t) => t.key)).toEqual([
      ...SERVICE_TEMPLATE_KEYS,
    ]);
    const serviceSlugs = SEED_SERVICES.map((s) => s.slug);
    expect(serviceSlugs).toEqual([
      "web-design",
      "web-development",
      "digital-marketing",
    ]);
    expect(serviceSlugs).not.toContain("website-development");

    for (const tpl of SEED_SERVICE_TEMPLATES) {
      const res = validateTemplateSections(tpl.key, tpl.defaultSections);
      expect(
        res.success,
        `ServiceTemplate "${tpl.key}" failed validation`
      ).toBe(true);
    }

    for (const svc of SEED_SERVICES) {
      expect(svc.status).toBe("PUBLISHED");
      const sectionCheck = validateTemplateSections(
        svc.templateKey,
        svc.sections
      );
      expect(
        sectionCheck.success,
        `Service "${svc.slug}" sections failed validation`
      ).toBe(true);

      const entityCheck = serviceInputSchema.safeParse({
        slug: svc.slug,
        title: svc.title,
        shortDescription: svc.shortDescription,
        status: svc.status,
        sortOrder: svc.sortOrder,
        templateId: "svc_tpl_id",
        sections: svc.sections,
        seoTitle: svc.seoTitle,
        seoDescription: svc.seoDescription,
      });
      expect(entityCheck.success, `Service "${svc.slug}" entity invalid`).toBe(
        true
      );
    }

    const dm = SEED_SERVICES.find((s) => s.slug === "digital-marketing");
    const dmPricing = dm?.sections.pricing as {
      tiers: Array<{ priceDisplay: string }>;
    };
    expect(dmPricing.tiers.map((t) => t.priceDisplay)).toEqual([
      "$199",
      "$499+",
      "$899+",
    ]);
  });

  it("provides 3 canonical PricingPlans with exact cents, yearlyCents: null, and isStartingPrice flags", () => {
    expect(SEED_PRICING_PLANS).toHaveLength(3);
    expect(SEED_PRICING_PLANS.map((p) => p.slug)).toEqual([
      "starter",
      "growth",
      "scale",
    ]);
    expect(SEED_PRICING_PLANS.map((p) => p.monthlyCents)).toEqual([
      9900, 15000, 30000,
    ]);
    expect(SEED_PRICING_PLANS.map((p) => p.isStartingPrice)).toEqual([
      false,
      true,
      true,
    ]);
    expect(SEED_PRICING_PLANS.map((p) => p.priceDisplay)).toEqual([
      "$99",
      "$150+",
      "$300+",
    ]);

    for (const plan of SEED_PRICING_PLANS) {
      expect(plan.yearlyCents).toBeNull();
      expect(pricingPlanInputSchema.safeParse(plan).success).toBe(true);
    }
  });

  it("provides 27 PortfolioItems with featured flags and finance-management-app caseStudy + 5 gallery items", () => {
    expect(SEED_PORTFOLIO_ITEMS).toHaveLength(27);
    const slugs = new Set(SEED_PORTFOLIO_ITEMS.map((i) => i.slug));
    expect(slugs.size).toBe(27);

    const featured = SEED_PORTFOLIO_ITEMS.filter((i) => i.isFeatured).map(
      (i) => i.slug
    );
    expect(featured).toEqual([
      "nft-landing-page",
      "space-travel-website-exploration",
      "cyber-security-agency-platform",
      "music-festival-landing-page-template",
    ]);

    const finance = SEED_PORTFOLIO_ITEMS.find(
      (i) => i.slug === "finance-management-app"
    );
    expect(finance).toBeDefined();
    expect(finance?.caseStudy).not.toBeNull();
    expect(finance?.media).toHaveLength(5);
    expect(finance?.media.map((m) => m.sortOrder)).toEqual([0, 1, 2, 3, 4]);

    for (const item of SEED_PORTFOLIO_ITEMS) {
      const parsed = portfolioItemInputSchema.safeParse(item);
      expect(parsed.success, `PortfolioItem "${item.slug}" invalid`).toBe(true);
    }
  });

  it("provides 1 featured BlogPost and 38 feed articles with valid readTimeMinutes and content blocks", () => {
    expect(SEED_BLOG_POSTS).toHaveLength(39);
    const slugs = new Set(SEED_BLOG_POSTS.map((p) => p.slug));
    expect(slugs.size).toBe(39);

    const featured = SEED_BLOG_POSTS.filter((p) => p.isFeatured);
    expect(featured).toHaveLength(1);
    expect(featured[0].slug).toBe("what-does-ppc-stand-for");

    for (const post of SEED_BLOG_POSTS) {
      expect(Number.isInteger(post.readTimeMinutes)).toBe(true);
      expect(post.readTimeMinutes).toBeGreaterThanOrEqual(1);
      expect(Number.isNaN(Date.parse(post.publishedAt))).toBe(false);
      expect(
        blogContentSchema.safeParse(post.content).success,
        `BlogPost "${post.slug}" content invalid`
      ).toBe(true);
      expect(
        blogPostInputSchema.safeParse(post).success,
        `BlogPost "${post.slug}" input invalid`
      ).toBe(true);
    }
  });

  it("provides Testimonials across the 3 canonical categories including Float ratings", () => {
    expect(SEED_TESTIMONIALS).toHaveLength(21);
    const externalIds = new Set(SEED_TESTIMONIALS.map((t) => t.externalId));
    expect(externalIds.size).toBe(21);

    const categories = new Set(SEED_TESTIMONIALS.map((t) => t.category));
    expect(categories).toEqual(
      new Set(["Website Design", "Web Development", "Digital Marketing"])
    );

    const floatReview = SEED_TESTIMONIALS.find((t) => t.rating === 4.5);
    expect(floatReview).toBeDefined();

    for (const review of SEED_TESTIMONIALS) {
      expect(
        testimonialInputSchema.safeParse(review).success,
        `Testimonial "${review.externalId}" invalid`
      ).toBe(true);
    }
  });

  it("references only /seed-assets/ local asset files and verifies every one exists under public/", () => {
    const assetPaths = new Set<string>();
    collectLocalAssetPaths(SEED_PAGES, assetPaths);
    collectLocalAssetPaths(SEED_SERVICES, assetPaths);
    collectLocalAssetPaths(SEED_PORTFOLIO_ITEMS, assetPaths);
    collectLocalAssetPaths(SEED_BLOG_POSTS, assetPaths);
    collectLocalAssetPaths(SEED_TESTIMONIALS, assetPaths);

    expect(assetPaths.size).toBeGreaterThan(20);

    const nonSeedAssets = Array.from(assetPaths).filter(
      (p) => !p.startsWith("/seed-assets/")
    );
    expect(nonSeedAssets).toEqual([]);

    const publicDir = path.resolve(process.cwd(), "public");
    const missing: string[] = [];
    for (const assetPath of assetPaths) {
      const diskPath = path.join(publicDir, assetPath.slice(1));
      if (!fs.existsSync(diskPath)) {
        missing.push(assetPath);
      }
    }

    expect(missing).toEqual([]);
  });
});
