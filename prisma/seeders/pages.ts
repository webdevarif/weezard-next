import type { Prisma } from "../../src/generated/prisma/client";
import { SEED_PAGES, SEED_PAGE_TEMPLATES } from "../../src/lib/seed-data/pages";
import { pageInputSchema } from "../../src/lib/validation/cms";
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
      // Sync template metadata/defaults on reseed so existing DBs pick up new schema fields without overwriting Page rows.
      await ctx.prisma.pageTemplate.update({
        where: { id: existing.id },
        data: {
          fieldSchema: tpl.fieldSchema as Prisma.InputJsonValue,
          defaultSections: validation.data as Prisma.InputJsonValue,
        },
      });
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

    const templateId = templateIdsByKey.get(page.templateKey);
    if (!templateId) {
      throw new Error(`Missing PageTemplate "${page.templateKey}" for Page "${page.slug}".`);
    }

    const parsedPage = pageInputSchema.safeParse({
      slug: page.slug,
      title: page.title,
      status: page.status,
      templateId,
      sections: validation.data,
      seoTitle: page.seoTitle,
      seoDescription: page.seoDescription,
      ogImageUrl: page.ogImageUrl,
    });
    if (!parsedPage.success) {
      throw new Error(
        `Invalid Page "${page.slug}": ${parsedPage.error.issues.map((i) => i.message).join("; ")}`
      );
    }

    const existing = await ctx.prisma.page.findUnique({
      where: { slug: page.slug },
      select: { id: true, sections: true },
    });

    if (existing) {
      if (
        page.slug === "services" &&
        existing.sections &&
        typeof existing.sections === "object" &&
        !Array.isArray(existing.sections)
      ) {
        const sectionsObj = { ...(existing.sections as Record<string, unknown>) };
        const existingWhy =
          sectionsObj.whyChooseUs &&
          typeof sectionsObj.whyChooseUs === "object" &&
          !Array.isArray(sectionsObj.whyChooseUs)
            ? { ...(sectionsObj.whyChooseUs as Record<string, unknown>) }
            : null;
        const seedWhy = (page.sections as Record<string, unknown>).whyChooseUs as
          | Record<string, unknown>
          | undefined;

        if (existingWhy && seedWhy) {
          let changed = false;
          for (const fk of ["badge", "description", "cta"]) {
            const cur = existingWhy[fk];
            if (
              (cur === undefined || cur === null || cur === "") &&
              seedWhy[fk] !== undefined
            ) {
              existingWhy[fk] = seedWhy[fk];
              changed = true;
            }
          }
          if (changed && typeof ctx.prisma.page.update === "function") {
            sectionsObj.whyChooseUs = existingWhy;
            await ctx.prisma.page.update({
              where: { id: existing.id },
              data: { sections: sectionsObj as Prisma.InputJsonValue },
            });
          }
        }
      }
      pageSkipped++;
      continue;
    }

    await ctx.prisma.page.create({
      data: {
        slug: parsedPage.data.slug,
        title: parsedPage.data.title,
        status: parsedPage.data.status,
        sections: parsedPage.data.sections as Prisma.InputJsonValue,
        seoTitle: parsedPage.data.seoTitle ?? null,
        seoDescription: parsedPage.data.seoDescription ?? null,
        ogImageUrl: parsedPage.data.ogImageUrl ?? null,
        publishedAt: new Date(),
        templateId: parsedPage.data.templateId,
      },
    });
    pageInserted++;
  }

  return [
    { entity: "PageTemplate", inserted: tplInserted, skipped: tplSkipped },
    { entity: "Page", inserted: pageInserted, skipped: pageSkipped },
  ];
}
