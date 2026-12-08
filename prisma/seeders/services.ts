import type { Prisma } from "../../src/generated/prisma/client";
import { SEED_SERVICES, SEED_SERVICE_TEMPLATES } from "../../src/lib/seed-data/services";
import { serviceInputSchema } from "../../src/lib/validation/cms";
import { validateTemplateSections } from "../../src/lib/validation/templates";
import type { SeedContext, SeederResult } from "./types";

const STALE_SERVICE_ASSET_PATH_REPLACEMENTS: Record<string, string> = {
  "/services/digital-marketing/hero/hero-banner.png":
    "/seed-assets/services/digital-marketing/hero/hero_banner.svg",
  "/services/web-development/projects/project-1.jpg":
    "/seed-assets/services/web-development/projects/project-1-ecommerce.jpg",
};

function stableJsonStringify(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value
      .map((item) => (item === undefined ? "null" : stableJsonStringify(item)))
      .join(",")}]`;
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const entries = Object.keys(record)
      .sort()
      .filter((k) => record[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${stableJsonStringify(record[k])}`);
    return `{${entries.join(",")}}`;
  }
  return JSON.stringify(value);
}

function repairStaleServicePaths(value: unknown): {
  value: unknown;
  changed: boolean;
} {
  if (typeof value === "string") {
    if (Object.hasOwn(STALE_SERVICE_ASSET_PATH_REPLACEMENTS, value)) {
      return {
        value: STALE_SERVICE_ASSET_PATH_REPLACEMENTS[value],
        changed: true,
      };
    }
    return { value, changed: false };
  }

  if (Array.isArray(value)) {
    let changed = false;
    const next = value.map((item) => {
      const res = repairStaleServicePaths(item);
      if (res.changed) changed = true;
      return res.value;
    });
    return { value: next, changed };
  }

  if (value !== null && typeof value === "object") {
    let changed = false;
    const next: Record<string, unknown> = {};
    for (const [key, entryValue] of Object.entries(value)) {
      const res = repairStaleServicePaths(entryValue);
      if (res.changed) changed = true;
      next[key] = res.value;
    }
    return { value: next, changed };
  }

  return { value, changed: false };
}

/**
 * Seeds the 3 canonical ServiceTemplate and Service records non-destructively.
 * Keeps ServiceTemplate definitions in sync with SEED_SERVICE_TEMPLATES and repairs
 * stale Spec 0002 /services/... asset paths or missing seeded heroImageId links on canonical services.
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
      select: { id: true, fieldSchema: true, defaultSections: true },
    });

    if (existing) {
      const hasTemplateFields =
        existing.fieldSchema !== undefined &&
        existing.defaultSections !== undefined;
      const schemaChanged =
        hasTemplateFields &&
        stableJsonStringify(existing.fieldSchema) !==
          stableJsonStringify(tpl.fieldSchema);
      const sectionsChanged =
        hasTemplateFields &&
        stableJsonStringify(existing.defaultSections) !==
          stableJsonStringify(validation.data);

      if (
        (schemaChanged || sectionsChanged) &&
        typeof ctx.prisma.serviceTemplate.update === "function"
      ) {
        await ctx.prisma.serviceTemplate.update({
          where: { id: existing.id },
          data: {
            ...(schemaChanged
              ? { fieldSchema: tpl.fieldSchema as Prisma.InputJsonValue }
              : {}),
            ...(sectionsChanged
              ? { defaultSections: validation.data as Prisma.InputJsonValue }
              : {}),
          },
        });
      }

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

    const templateId = templateIdsByKey.get(svc.templateKey);
    if (!templateId) {
      throw new Error(
        `Missing ServiceTemplate "${svc.templateKey}" for Service "${svc.slug}".`
      );
    }

    const heroImageId = ctx.mediaByUrl.get(svc.heroImageUrl) ?? null;
    const parsedService = serviceInputSchema.safeParse({
      slug: svc.slug,
      title: svc.title,
      shortDescription: svc.shortDescription,
      status: svc.status,
      sortOrder: svc.sortOrder,
      templateId,
      heroImageId,
      sections: validation.data,
      seoTitle: svc.seoTitle,
      seoDescription: svc.seoDescription,
    });
    if (!parsedService.success) {
      throw new Error(
        `Invalid Service "${svc.slug}": ${parsedService.error.issues.map((i) => i.message).join("; ")}`
      );
    }

    const existing = await ctx.prisma.service.findUnique({
      where: { slug: svc.slug },
      select: { id: true, sections: true, heroImageId: true },
    });

    if (existing) {
      const repaired = repairStaleServicePaths(existing.sections);
      const shouldLinkHero = existing.heroImageId === null && heroImageId !== null;

      if (
        (repaired.changed || shouldLinkHero) &&
        typeof ctx.prisma.service.update === "function"
      ) {
        await ctx.prisma.service.update({
          where: { id: existing.id },
          data: {
            ...(repaired.changed
              ? { sections: repaired.value as Prisma.InputJsonValue }
              : {}),
            ...(shouldLinkHero ? { heroImageId } : {}),
          },
        });
      }

      svcSkipped++;
      continue;
    }

    await ctx.prisma.service.create({
      data: {
        slug: parsedService.data.slug,
        title: parsedService.data.title,
        shortDescription: parsedService.data.shortDescription,
        status: parsedService.data.status,
        sortOrder: parsedService.data.sortOrder,
        sections: parsedService.data.sections as Prisma.InputJsonValue,
        seoTitle: parsedService.data.seoTitle ?? null,
        seoDescription: parsedService.data.seoDescription ?? null,
        templateId: parsedService.data.templateId,
        heroImageId: parsedService.data.heroImageId ?? null,
      },
    });
    svcInserted++;
  }

  return [
    { entity: "ServiceTemplate", inserted: tplInserted, skipped: tplSkipped },
    { entity: "Service", inserted: svcInserted, skipped: svcSkipped },
  ];
}
