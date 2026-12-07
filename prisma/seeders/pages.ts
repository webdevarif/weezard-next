import type { Prisma } from "../../src/generated/prisma/client";
import { SEED_PAGES, SEED_PAGE_TEMPLATES } from "../../src/lib/seed-data/pages";
import { validateTemplateSections } from "../../src/lib/validation/templates";
import type { SeedContext, SeederResult } from "./types";

/**
 * Seeds all 8 PageTemplate and Page records non-destructively (create if missing by key/slug).
 */
export async function seedPages(ctx: SeedContext): Promise<SeederResult[]> {
  const templateIdsByKey = new Map<string, string>();
  let tplInserted = 0;
  let tplSkipped = 0;

  for (const tpl of SEED_PAGE_TEMPLATES) {
    const validation = validateTemplateSections(tpl.key, tpl.defaultSections);
    if (!validation.success) {
      throw new Error(
        `Invalid defaultSections for PageTemplate "${tpl.key}": ${validation.error}`
      );
    }

    const existing = await ctx.prisma.pageTemplate.findUnique({
      where: { key: tpl.key },
      select: { id: true },
    });

    if (existing) {
      templateIdsByKey.set(tpl.key, existing.id);
      tplSkipped++;
      continue;
    }

    const created = await ctx.prisma.pageTemplate.create({
      data: {
        key: tpl.key,
        name: tpl.name,
        description: tpl.description,
        fieldSchema: tpl.fieldSchema as Prisma.InputJsonValue,
        defaultSections: validation.data as Prisma.InputJsonValue,
      },
      select: { id: true },
    });
    templateIdsByKey.set(tpl.key, created.id);
    tplInserted++;
  }

  let pageInserted = 0;
  let pageSkipped = 0;

  for (const page of SEED_PAGES) {
    const validation = validateTemplateSections(page.templateKey, page.sections);
    if (!validation.success) {
      throw new Error(
        `Invalid sections for Page "${page.slug}": ${validation.error}`
      );
    }

    const existing = await ctx.prisma.page.findUnique({
      where: { slug: page.slug },
      select: { id: true },
    });

    if (existing) {
      pageSkipped++;
      continue;
    }

    const templateId = templateIdsByKey.get(page.templateKey);
    if (!templateId) {
      throw new Error(`Missing PageTemplate "${page.templateKey}" for Page "${page.slug}".`);
    }

    await ctx.prisma.page.create({
      data: {
        slug: page.slug,
        title: page.title,
        status: page.status,
        sections: validation.data as Prisma.InputJsonValue,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
        ogImageUrl: page.ogImageUrl,
        publishedAt: new Date(),
        templateId,
      },
    });
    pageInserted++;
  }

  return [
    { entity: "PageTemplate", inserted: tplInserted, skipped: tplSkipped },
    { entity: "Page", inserted: pageInserted, skipped: pageSkipped },
  ];
}
