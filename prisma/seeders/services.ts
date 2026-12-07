import type { Prisma } from "../../src/generated/prisma/client";
import { SEED_SERVICES, SEED_SERVICE_TEMPLATES } from "../../src/lib/seed-data/services";
import { validateTemplateSections } from "../../src/lib/validation/templates";
import type { SeedContext, SeederResult } from "./types";

/**
 * Seeds the 3 canonical ServiceTemplate and Service records non-destructively.
 */
export async function seedServices(ctx: SeedContext): Promise<SeederResult[]> {
  const templateIdsByKey = new Map<string, string>();
  let tplInserted = 0;
  let tplSkipped = 0;

  for (const tpl of SEED_SERVICE_TEMPLATES) {
    const validation = validateTemplateSections(tpl.key, tpl.defaultSections);
    if (!validation.success) {
      throw new Error(
        `Invalid defaultSections for ServiceTemplate "${tpl.key}": ${validation.error}`
      );
    }

    const existing = await ctx.prisma.serviceTemplate.findUnique({
      where: { key: tpl.key },
      select: { id: true },
    });

    if (existing) {
      templateIdsByKey.set(tpl.key, existing.id);
      tplSkipped++;
      continue;
    }

    const created = await ctx.prisma.serviceTemplate.create({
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

  let svcInserted = 0;
  let svcSkipped = 0;

  for (const svc of SEED_SERVICES) {
    const validation = validateTemplateSections(svc.templateKey, svc.sections);
    if (!validation.success) {
      throw new Error(
        `Invalid sections for Service "${svc.slug}": ${validation.error}`
      );
    }

    const existing = await ctx.prisma.service.findUnique({
      where: { slug: svc.slug },
      select: { id: true },
    });

    if (existing) {
      svcSkipped++;
      continue;
    }

    const templateId = templateIdsByKey.get(svc.templateKey);
    if (!templateId) {
      throw new Error(
        `Missing ServiceTemplate "${svc.templateKey}" for Service "${svc.slug}".`
      );
    }

    const heroImageId = ctx.mediaByUrl.get(svc.heroImageUrl) ?? null;

    await ctx.prisma.service.create({
      data: {
        slug: svc.slug,
        title: svc.title,
        shortDescription: svc.shortDescription,
        status: svc.status,
        sortOrder: svc.sortOrder,
        sections: validation.data as Prisma.InputJsonValue,
        seoTitle: svc.seoTitle,
        seoDescription: svc.seoDescription,
        templateId,
        heroImageId,
      },
    });
    svcInserted++;
  }

  return [
    { entity: "ServiceTemplate", inserted: tplInserted, skipped: tplSkipped },
    { entity: "Service", inserted: svcInserted, skipped: svcSkipped },
  ];
}
