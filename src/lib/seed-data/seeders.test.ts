import { spawnSync } from "node:child_process";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockHashPassword } = vi.hoisted(() => ({
  mockHashPassword: vi.fn(async (pw: string) => `scrypt:${pw}`),
}));

vi.mock("better-auth/crypto", () => ({
  hashPassword: mockHashPassword,
}));

import { resetSeededCmsTables } from "../../../prisma/seed";
import {
  replaceUrlsInJson,
  syncCloudinaryAssets,
} from "../../../prisma/seed-cloudinary";
import { seedInitialAdmin } from "../../../prisma/seeders/admin";
import {
  seedBlogPosts,
  seedPortfolioItems,
  seedPricingPlans,
  seedTestimonials,
} from "../../../prisma/seeders/content";
import { seedMediaAssets } from "../../../prisma/seeders/media";
import { seedPages } from "../../../prisma/seeders/pages";
import { seedServices } from "../../../prisma/seeders/services";
import type { SeedContext } from "../../../prisma/seeders/types";
import type { PrismaClient } from "../../generated/prisma/client";

function createInMemorySeedPrisma() {
  const pageTemplates = new Map<string, { id: string; key: string }>();
  const pages = new Map<string, { id: string; slug: string; title: string }>();
  const serviceTemplates = new Map<string, { id: string; key: string }>();
  const services = new Map<string, { id: string; slug: string; title: string }>();
  const pricingPlans = new Map<string, { id: string; slug: string; name: string }>();
  const portfolioItems = new Map<
    string,
    { id: string; slug: string; galleryCount: number }
  >();
  const portfolioMedia: Array<{ id: string; portfolioItemId: string }> = [];
  const blogPosts = new Map<string, { id: string; slug: string }>();
  const testimonials = new Map<string, { id: string; externalId: string }>();
  const mediaAssets: Array<{ id: string; url: string; publicId: string }> = [];

  let seq = 1;
  const nextId = (prefix: string) => `${prefix}_${seq++}`;

  const prisma = {
    $transaction: vi.fn(async (fn: (tx: unknown) => Promise<unknown>) =>
      fn(prisma)
    ),
    mediaAsset: {
      findMany: vi.fn(async () => [...mediaAssets]),
      create: vi.fn(async ({ data }: { data: { url: string; publicId: string } }) => {
        const created = { id: nextId("media"), url: data.url, publicId: data.publicId };
        mediaAssets.push(created);
        return created;
      }),
    },
    pageTemplate: {
      findUnique: vi.fn(async ({ where }: { where: { key: string } }) =>
        pageTemplates.get(where.key) ?? null
      ),
      create: vi.fn(async ({ data }: { data: { key: string } }) => {
        const created = { id: nextId("ptpl"), key: data.key };
        pageTemplates.set(data.key, created);
        return created;
      }),
      update: vi.fn(
        async ({
          where,
          data,
        }: {
          where: { id: string };
          data: Record<string, unknown>;
        }) => {
          for (const [key, value] of pageTemplates.entries()) {
            if (value.id === where.id) {
              const updated = { ...value, ...data };
              pageTemplates.set(key, updated);
              return updated;
            }
          }
          return null;
        }
      ),
    },
    page: {
      findUnique: vi.fn(async ({ where }: { where: { slug: string } }) =>
        pages.get(where.slug) ?? null
      ),
      create: vi.fn(async ({ data }: { data: { slug: string; title: string } }) => {
        const created = { id: nextId("page"), slug: data.slug, title: data.title };
        pages.set(data.slug, created);
        return created;
      }),
    },
    serviceTemplate: {
      findUnique: vi.fn(async ({ where }: { where: { key: string } }) =>
        serviceTemplates.get(where.key) ?? null
      ),
      create: vi.fn(async ({ data }: { data: { key: string } }) => {
        const created = { id: nextId("stpl"), key: data.key };
        serviceTemplates.set(data.key, created);
        return created;
      }),
    },
    service: {
      findUnique: vi.fn(async ({ where }: { where: { slug: string } }) =>
        services.get(where.slug) ?? null
      ),
      create: vi.fn(async ({ data }: { data: { slug: string; title: string } }) => {
        const created = { id: nextId("svc"), slug: data.slug, title: data.title };
        services.set(data.slug, created);
        return created;
      }),
    },
    pricingPlan: {
      findUnique: vi.fn(async ({ where }: { where: { slug: string } }) =>
        pricingPlans.get(where.slug) ?? null
      ),
      create: vi.fn(async ({ data }: { data: { slug: string; name: string } }) => {
        const created = { id: nextId("plan"), slug: data.slug, name: data.name };
        pricingPlans.set(data.slug, created);
        return created;
      }),
    },
    portfolioItem: {
      findUnique: vi.fn(async ({ where }: { where: { slug: string } }) => {
        const found = portfolioItems.get(where.slug);
        return found
          ? { id: found.id, _count: { gallery: found.galleryCount } }
          : null;
      }),
      create: vi.fn(async ({ data }: { data: { slug: string } }) => {
        const created = { id: nextId("port"), slug: data.slug, galleryCount: 0 };
        portfolioItems.set(data.slug, created);
        return created;
      }),
    },
    portfolioMedia: {
      create: vi.fn(async ({ data }: { data: { portfolioItemId: string } }) => {
        const created = { id: nextId("pmedia"), portfolioItemId: data.portfolioItemId };
        portfolioMedia.push(created);
        for (const item of portfolioItems.values()) {
          if (item.id === data.portfolioItemId) {
            item.galleryCount++;
          }
        }
        return created;
      }),
    },
    blogPost: {
      findUnique: vi.fn(async ({ where }: { where: { slug: string } }) =>
        blogPosts.get(where.slug) ?? null
      ),
      create: vi.fn(async ({ data }: { data: { slug: string } }) => {
        const created = { id: nextId("post"), slug: data.slug };
        blogPosts.set(data.slug, created);
        return created;
      }),
    },
    testimonial: {
      findUnique: vi.fn(async ({ where }: { where: { externalId: string } }) =>
        testimonials.get(where.externalId) ?? null
      ),
      create: vi.fn(async ({ data }: { data: { externalId: string } }) => {
        const created = { id: nextId("rev"), externalId: data.externalId };
        testimonials.set(data.externalId, created);
        return created;
      }),
    },
  };

  return {
    prisma: prisma as unknown as PrismaClient & { $transaction: ReturnType<typeof vi.fn> },
    stores: {
      pages,
      pricingPlans,
      portfolioItems,
      portfolioMedia,
      mediaAssets,
    },
  };
}

describe("Prisma seeders & CLI guards (Spec 0002 AC-1, AC-2, AC-3, AC-4, AC-6)", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.SEED_ADMIN_EMAIL;
    delete process.env.SEED_ADMIN_PASSWORD;
    delete process.env.ALLOW_PRODUCTION_SEED_RESET;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("seedInitialAdmin (AC-3)", () => {
    function createAdminMockPrisma(adminCount: number) {
      const adminCreate = vi.fn();
      const accountCreate = vi.fn();
      const prisma = {
        adminUser: {
          count: vi.fn(async () => adminCount),
        },
        $transaction: vi.fn(async (fn: (tx: unknown) => Promise<void>) =>
          fn({
            adminUser: { create: adminCreate },
            account: { create: accountCreate },
          })
        ),
      } as unknown as PrismaClient;
      return { prisma, adminCreate, accountCreate };
    }

    it("skips cleanly when neither SEED_ADMIN_EMAIL nor SEED_ADMIN_PASSWORD is set", async () => {
      const { prisma } = createAdminMockPrisma(0);
      await expect(seedInitialAdmin(prisma)).resolves.toEqual({
        entity: "AdminUser",
        inserted: 0,
        skipped: 0,
      });
    });

    it("fails fast if only one of SEED_ADMIN_EMAIL or SEED_ADMIN_PASSWORD is set", async () => {
      const { prisma } = createAdminMockPrisma(0);
      process.env.SEED_ADMIN_EMAIL = "admin@weezard.co";
      await expect(seedInitialAdmin(prisma)).rejects.toThrow(
        "Both SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set together."
      );

      delete process.env.SEED_ADMIN_EMAIL;
      process.env.SEED_ADMIN_PASSWORD = "StrongPassword123";
      await expect(seedInitialAdmin(prisma)).rejects.toThrow(
        "Both SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set together."
      );
    });

    it("fails fast if SEED_ADMIN_PASSWORD is shorter than 8 characters", async () => {
      const { prisma } = createAdminMockPrisma(0);
      process.env.SEED_ADMIN_EMAIL = "admin@weezard.co";
      process.env.SEED_ADMIN_PASSWORD = "short";

      await expect(seedInitialAdmin(prisma)).rejects.toThrow(
        "SEED_ADMIN_PASSWORD must be at least 8 characters long."
      );
    });

    it("skips creating an admin when at least one AdminUser already exists", async () => {
      const { prisma, adminCreate, accountCreate } = createAdminMockPrisma(1);
      process.env.SEED_ADMIN_EMAIL = "admin@weezard.co";
      process.env.SEED_ADMIN_PASSWORD = "StrongPassword123";

      await expect(seedInitialAdmin(prisma)).resolves.toEqual({
        entity: "AdminUser",
        inserted: 0,
        skipped: 1,
      });
      expect(mockHashPassword).not.toHaveBeenCalled();
      expect(adminCreate).not.toHaveBeenCalled();
      expect(accountCreate).not.toHaveBeenCalled();
    });

    it("creates AdminUser and credential Account with hashed password when zero admins exist", async () => {
      const { prisma, adminCreate, accountCreate } = createAdminMockPrisma(0);
      process.env.SEED_ADMIN_EMAIL = "  admin@weezard.co  ";
      process.env.SEED_ADMIN_PASSWORD = "StrongPassword123";

      await expect(seedInitialAdmin(prisma)).resolves.toEqual({
        entity: "AdminUser",
        inserted: 1,
        skipped: 0,
      });
      expect(mockHashPassword).toHaveBeenCalledWith("StrongPassword123");
      expect(adminCreate).toHaveBeenCalledWith({
        data: expect.objectContaining({
          email: "admin@weezard.co",
          emailVerified: true,
          role: "ADMIN",
        }),
      });
      const adminId = adminCreate.mock.calls[0][0].data.id;
      expect(accountCreate).toHaveBeenCalledWith({
        data: expect.objectContaining({
          accountId: adminId,
          userId: adminId,
          providerId: "credential",
          password: "scrypt:StrongPassword123",
        }),
      });
    });
  });

  describe("idempotent CMS & media seeders (AC-1, AC-2, AC-4)", () => {
    it("scans only public/seed-assets/ in seedMediaAssets (excluding public/services/ SVGs)", async () => {
      const { prisma, stores } = createInMemorySeedPrisma();
      const mediaRun = await seedMediaAssets(prisma);

      expect(mediaRun.result.inserted).toBeGreaterThan(20);
      expect(stores.mediaAssets.length).toBe(mediaRun.result.inserted);
      expect(
        stores.mediaAssets.every((m) => m.url.startsWith("/seed-assets/"))
      ).toBe(true);
      expect(
        stores.mediaAssets.some((m) => m.url.startsWith("/services/"))
      ).toBe(false);
    });

    it("populates all CMS entities transactionally on first run and skips edited/existing records on second run", async () => {
      const { prisma, stores } = createInMemorySeedPrisma();

      const mediaRun1 = await seedMediaAssets(prisma);
      expect(mediaRun1.result.inserted).toBeGreaterThan(20);
      expect(mediaRun1.result.skipped).toBe(0);

      const ctx1: SeedContext = { prisma, mediaByUrl: mediaRun1.mediaByUrl };
      const pages1 = await seedPages(ctx1);
      const services1 = await seedServices(ctx1);
      const pricing1 = await seedPricingPlans(ctx1);
      const portfolio1 = await seedPortfolioItems(ctx1);
      const blogs1 = await seedBlogPosts(ctx1);
      const testimonials1 = await seedTestimonials(ctx1);

      expect(pages1).toEqual([
        { entity: "PageTemplate", inserted: 8, skipped: 0 },
        { entity: "Page", inserted: 8, skipped: 0 },
      ]);
      expect(services1).toEqual([
        { entity: "ServiceTemplate", inserted: 3, skipped: 0 },
        { entity: "Service", inserted: 3, skipped: 0 },
      ]);
      expect(pricing1).toEqual({ entity: "PricingPlan", inserted: 3, skipped: 0 });
      expect(portfolio1).toEqual([
        { entity: "PortfolioItem", inserted: 27, skipped: 0 },
        { entity: "PortfolioMedia", inserted: 5, skipped: 0 },
      ]);
      expect(prisma.$transaction).toHaveBeenCalledTimes(27);
      expect(blogs1).toEqual({ entity: "BlogPost", inserted: 39, skipped: 0 });
      expect(testimonials1).toEqual({
        entity: "Testimonial",
        inserted: 21,
        skipped: 0,
      });

      // Simulate admin edit + Cloudinary sync updating publicId on a media asset
      stores.pages.get("home")!.title = "Admin Edited Home";
      stores.pricingPlans.get("starter")!.name = "Admin Edited Starter";
      stores.mediaAssets[0].publicId = "weezard/synced-asset";

      const mediaRun2 = await seedMediaAssets(prisma);
      expect(mediaRun2.result.inserted).toBe(0);
      expect(mediaRun2.result.skipped).toBe(mediaRun1.result.inserted);

      const ctx2: SeedContext = { prisma, mediaByUrl: mediaRun2.mediaByUrl };
      expect(await seedPages(ctx2)).toEqual([
        { entity: "PageTemplate", inserted: 0, skipped: 8 },
        { entity: "Page", inserted: 0, skipped: 8 },
      ]);
      expect(await seedServices(ctx2)).toEqual([
        { entity: "ServiceTemplate", inserted: 0, skipped: 3 },
        { entity: "Service", inserted: 0, skipped: 3 },
      ]);
      expect(await seedPricingPlans(ctx2)).toEqual({
        entity: "PricingPlan",
        inserted: 0,
        skipped: 3,
      });
      expect(await seedPortfolioItems(ctx2)).toEqual([
        { entity: "PortfolioItem", inserted: 0, skipped: 27 },
        { entity: "PortfolioMedia", inserted: 0, skipped: 5 },
      ]);
      expect(await seedBlogPosts(ctx2)).toEqual({
        entity: "BlogPost",
        inserted: 0,
        skipped: 39,
      });
      expect(await seedTestimonials(ctx2)).toEqual({
        entity: "Testimonial",
        inserted: 0,
        skipped: 21,
      });

      expect(stores.pages.get("home")?.title).toBe("Admin Edited Home");
      expect(stores.pricingPlans.get("starter")?.name).toBe(
        "Admin Edited Starter"
      );
    });

    it("throws inside seedPortfolioItems when a PortfolioMedia asset URL is missing from mediaByUrl", async () => {
      const { prisma } = createInMemorySeedPrisma();
      const ctx: SeedContext = { prisma, mediaByUrl: new Map() };

      await expect(seedPortfolioItems(ctx)).rejects.toThrow(
        /Missing MediaAsset for PortfolioMedia/
      );
    });

    it("updates stale ServiceTemplate.defaultSections and repairs legacy /services/... paths on canonical Services without overwriting user edits", async () => {
      const templateUpdates: Array<{ where: { id: string }; data: Record<string, unknown> }> = [];
      const serviceUpdates: Array<{ where: { id: string }; data: Record<string, unknown> }> = [];

      const { SEED_SERVICE_TEMPLATES, SEED_SERVICES } = await import("./services");
      const dmTemplate = SEED_SERVICE_TEMPLATES.find(
        (t) => t.key === "digital-marketing"
      )!;
      const wdTemplate = SEED_SERVICE_TEMPLATES.find(
        (t) => t.key === "web-design"
      )!;
      const devTemplate = SEED_SERVICE_TEMPLATES.find(
        (t) => t.key === "web-development"
      )!;

      const templateByKey = new Map([
        [
          "web-design",
          {
            id: "stpl_wd",
            key: "web-design",
            fieldSchema: wdTemplate.fieldSchema,
            defaultSections: wdTemplate.defaultSections,
          },
        ],
        [
          "web-development",
          {
            id: "stpl_dev",
            key: "web-development",
            fieldSchema: devTemplate.fieldSchema,
            defaultSections: devTemplate.defaultSections,
          },
        ],
        [
          "digital-marketing",
          {
            id: "stpl_dm",
            key: "digital-marketing",
            fieldSchema: dmTemplate.fieldSchema,
            // Stale defaultSections on digital-marketing
            defaultSections: {
              ...dmTemplate.defaultSections,
              hero: {
                ...(dmTemplate.defaultSections.hero as Record<string, unknown>),
                title: "Stale Old Default Title",
              },
            },
          },
        ],
      ]);

      const wdService = SEED_SERVICES.find((s) => s.slug === "web-design")!;
      const devService = SEED_SERVICES.find(
        (s) => s.slug === "web-development"
      )!;
      const dmService = SEED_SERVICES.find(
        (s) => s.slug === "digital-marketing"
      )!;

      const serviceBySlug = new Map([
        [
          "web-design",
          {
            id: "svc_wd",
            slug: "web-design",
            title: "Admin Custom Web Design Title",
            heroImageId: "media_wd_existing",
            sections: wdService.sections,
          },
        ],
        [
          "web-development",
          {
            id: "svc_dev",
            slug: "web-development",
            title: "Admin Custom Web Dev Title",
            heroImageId: "media_dev_existing",
            sections: {
              ...devService.sections,
              caseStudies: {
                title: "Custom Case Studies Title",
                items: [
                  {
                    title: "Legacy Path Case Study",
                    summary: "Kept user summary",
                    image: {
                      src: "/services/web-development/projects/project-1.jpg",
                      alt: "Project 1",
                    },
                    metrics: [],
                  },
                ],
              },
            },
          },
        ],
        [
          "digital-marketing",
          {
            id: "svc_dm",
            slug: "digital-marketing",
            title: "Admin Custom DM Title",
            heroImageId: "media_dm_existing",
            sections: {
              ...dmService.sections,
              hero: {
                ...(dmService.sections.hero as Record<string, unknown>),
                title: "Admin Edited Hero Headline",
                images: [
                  {
                    src: "/services/digital-marketing/hero/hero-banner.png",
                    alt: "DM Hero",
                  },
                ],
              },
            },
          },
        ],
      ]);

      const mockPrisma = {
        serviceTemplate: {
          findUnique: vi.fn(
            async ({ where }: { where: { key: string } }) =>
              templateByKey.get(where.key) ?? null
          ),
          update: vi.fn(
            async (args: { where: { id: string }; data: Record<string, unknown> }) => {
              templateUpdates.push(args);
              return args;
            }
          ),
          create: vi.fn(),
        },
        service: {
          findUnique: vi.fn(
            async ({ where }: { where: { slug: string } }) =>
              serviceBySlug.get(where.slug) ?? null
          ),
          update: vi.fn(
            async (args: { where: { id: string }; data: Record<string, unknown> }) => {
              serviceUpdates.push(args);
              return args;
            }
          ),
          create: vi.fn(),
        },
      } as unknown as PrismaClient;

      const mediaByUrl = new Map<string, string>(
        SEED_SERVICES.map((s) => [s.heroImageUrl, `media_${s.slug}`])
      );

      const res = await seedServices({ prisma: mockPrisma, mediaByUrl });
      expect(res).toEqual([
        { entity: "ServiceTemplate", inserted: 0, skipped: 3 },
        { entity: "Service", inserted: 0, skipped: 3 },
      ]);

      // Only the stale digital-marketing ServiceTemplate should be updated
      expect(templateUpdates).toHaveLength(1);
      expect(templateUpdates[0].where).toEqual({ id: "stpl_dm" });
      expect(templateUpdates[0].data.defaultSections).toBeDefined();

      // Only web-development and digital-marketing with legacy /services/... paths should be repaired
      expect(serviceUpdates).toHaveLength(2);

      const devUpdate = serviceUpdates.find((u) => u.where.id === "svc_dev")!;
      expect(devUpdate.data).not.toHaveProperty("title");
      expect(devUpdate.data).not.toHaveProperty("heroImageId");
      expect(
        (
          devUpdate.data.sections as {
            caseStudies: { title: string; items: Array<{ image: { src: string } }> };
          }
        ).caseStudies
      ).toMatchObject({
        title: "Custom Case Studies Title",
        items: [
          {
            image: {
              src: "/seed-assets/services/web-development/projects/project-1-ecommerce.jpg",
            },
          },
        ],
      });

      const dmUpdate = serviceUpdates.find((u) => u.where.id === "svc_dm")!;
      expect(dmUpdate.data).not.toHaveProperty("title");
      expect(
        (
          dmUpdate.data.sections as {
            hero: { title: string; images: Array<{ src: string }> };
          }
        ).hero
      ).toMatchObject({
        title: "Admin Edited Hero Headline",
        images: [
          {
            src: "/seed-assets/services/digital-marketing/hero/hero_banner.svg",
          },
        ],
      });
    });
  });

  describe("resetSeededCmsTables (AC-2, AC-6)", () => {
    it("deletes CMS tables in Restrict-safe order and preserves Auth, Lead, and admin-uploaded MediaAssets", async () => {
      (process.env as Record<string, string | undefined>).NODE_ENV = "test";
      const deleteOrder: string[] = [];
      const mediaAssetsInDb = [
        { id: "m1", publicId: "local/seed-assets/home/hero.png", url: "/seed-assets/home/hero.png" },
        { id: "m2", publicId: "weezard/admin-upload-1", url: "https://res.cloudinary.com/demo/admin.png" },
      ];

      const tx = {
        portfolioMedia: { deleteMany: vi.fn(async () => { deleteOrder.push("portfolioMedia"); }) },
        portfolioItem: { deleteMany: vi.fn(async () => { deleteOrder.push("portfolioItem"); }) },
        blogPost: { deleteMany: vi.fn(async () => { deleteOrder.push("blogPost"); }) },
        pricingPlan: { deleteMany: vi.fn(async () => { deleteOrder.push("pricingPlan"); }) },
        testimonial: { deleteMany: vi.fn(async () => { deleteOrder.push("testimonial"); }) },
        service: { deleteMany: vi.fn(async () => { deleteOrder.push("service"); }) },
        serviceTemplate: { deleteMany: vi.fn(async () => { deleteOrder.push("serviceTemplate"); }) },
        page: { deleteMany: vi.fn(async () => { deleteOrder.push("page"); }) },
        pageTemplate: { deleteMany: vi.fn(async () => { deleteOrder.push("pageTemplate"); }) },
        siteChromeConfig: { deleteMany: vi.fn(async () => { deleteOrder.push("siteChromeConfig"); }) },
        navigationMenuItem: { deleteMany: vi.fn(async () => { deleteOrder.push("navigationMenuItem"); }) },
        navigationMenu: { deleteMany: vi.fn(async () => { deleteOrder.push("navigationMenu"); }) },
        mediaAsset: {
          deleteMany: vi.fn(async ({ where }: { where: { OR: Array<Record<string, unknown>> } }) => {
            deleteOrder.push("mediaAsset");
            expect(where.OR).toEqual([
              { publicId: { startsWith: "local/" } },
              { url: { startsWith: "/seed-assets/" } },
              { url: { startsWith: "/services/" } },
            ]);
            const remaining = mediaAssetsInDb.filter(
              (m) =>
                !m.publicId.startsWith("local/") &&
                !m.url.startsWith("/seed-assets/") &&
                !m.url.startsWith("/services/")
            );
            expect(remaining.map((r) => r.publicId)).toEqual([
              "weezard/admin-upload-1",
            ]);
          }),
        },
        adminUser: { deleteMany: vi.fn() },
        session: { deleteMany: vi.fn() },
        account: { deleteMany: vi.fn() },
        verification: { deleteMany: vi.fn() },
        lead: { deleteMany: vi.fn() },
      };

      const prisma = {
        $transaction: vi.fn(async (fn: (t: typeof tx) => Promise<void>) => fn(tx)),
      } as unknown as PrismaClient;

      await resetSeededCmsTables(prisma);

      expect(deleteOrder).toEqual([
        "portfolioMedia",
        "portfolioItem",
        "blogPost",
        "pricingPlan",
        "testimonial",
        "service",
        "serviceTemplate",
        "page",
        "pageTemplate",
        "siteChromeConfig",
        "navigationMenuItem",
        "navigationMenu",
        "mediaAsset",
      ]);
      expect(tx.adminUser.deleteMany).not.toHaveBeenCalled();
      expect(tx.session.deleteMany).not.toHaveBeenCalled();
      expect(tx.account.deleteMany).not.toHaveBeenCalled();
      expect(tx.verification.deleteMany).not.toHaveBeenCalled();
      expect(tx.lead.deleteMany).not.toHaveBeenCalled();
    });

    it("throws before starting transaction in production unless ALLOW_PRODUCTION_SEED_RESET=true", async () => {
      (process.env as Record<string, string | undefined>).NODE_ENV =
        "production";
      const prisma = {
        $transaction: vi.fn(),
      } as unknown as PrismaClient;

      await expect(resetSeededCmsTables(prisma)).rejects.toThrow(
        "Refusing to run --force-reset in production without ALLOW_PRODUCTION_SEED_RESET=true."
      );
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });
  });

  describe("replaceUrlsInJson & syncCloudinaryAssets (AC-4)", () => {
    it("replaces nested local URLs inside arrays and objects without mutating unmatched values", () => {
      const urlMap = new Map<string, string>([
        ["/seed-assets/a.png", "https://res.cloudinary.com/demo/a.png"],
      ]);

      const unchanged = replaceUrlsInJson(
        { hero: { src: "/seed-assets/other.png", count: 3 } },
        urlMap
      );
      expect(unchanged.changed).toBe(false);

      const updated = replaceUrlsInJson(
        {
          hero: { src: "/seed-assets/a.png" },
          gallery: ["/seed-assets/a.png", "/seed-assets/b.png"],
        },
        urlMap
      );
      expect(updated.changed).toBe(true);
      expect(updated.next).toEqual({
        hero: { src: "https://res.cloudinary.com/demo/a.png" },
        gallery: [
          "https://res.cloudinary.com/demo/a.png",
          "/seed-assets/b.png",
        ],
      });
    });

    it("uploads local assets and updates Page, Service, PortfolioItem, BlogPost, and Testimonial URLs including retry-safe recovery", async () => {
      const publicRoot = path.resolve(process.cwd(), "public");
      const assetA = "/seed-assets/home/hero-banner/man-with-laptop.png";
      const assetB = "/seed-assets/reviews/testimonials/reviewer-1.png";
      const cdnA = "https://res.cloudinary.com/demo/image/upload/v1/weezard/a.png";
      const cdnB = "https://res.cloudinary.com/demo/image/upload/v1/weezard/b.png";

      const pageUpdate = vi.fn();
      const serviceUpdate = vi.fn();
      const portfolioUpdate = vi.fn();
      const blogUpdate = vi.fn();
      const testimonialUpdate = vi.fn();
      const mediaUpdate = vi.fn();

      // Simulate assetA still local/* (needs upload) and assetB already uploaded in an earlier partial run (url !== secureUrl)
      const prisma = {
        mediaAsset: {
          findMany: vi
            .fn()
            .mockResolvedValueOnce([
              {
                id: "m_a",
                publicId: `local${assetA}`,
                url: assetA,
                secureUrl: assetA,
                width: null,
                height: null,
                bytes: 100,
              },
            ])
            .mockResolvedValueOnce([
              { url: assetA, secureUrl: cdnA },
              { url: assetB, secureUrl: cdnB },
            ]),
          update: mediaUpdate,
        },
        page: {
          findMany: vi.fn(async () => [
            {
              id: "pg1",
              ogImageUrl: assetA,
              sections: { hero: { heroImage: { src: assetA } } },
            },
          ]),
          update: pageUpdate,
        },
        service: {
          findMany: vi.fn(async () => [
            { id: "sv1", sections: { hero: { heroImage: { src: assetA } } } },
          ]),
          update: serviceUpdate,
        },
        portfolioItem: {
          findMany: vi.fn(async () => [
            { id: "pf1", caseStudy: { gallery: [{ src: assetA }] } },
          ]),
          update: portfolioUpdate,
        },
        blogPost: {
          findMany: vi.fn(async () => [
            { id: "bp1", content: { blocks: [{ type: "image", src: assetA }] } },
          ]),
          update: blogUpdate,
        },
        testimonial: {
          findMany: vi.fn(async () => [
            { id: "ts1", authorAvatarUrl: assetB },
          ]),
          update: testimonialUpdate,
        },
      } as unknown as PrismaClient;

      const uploadFile = vi.fn(async (_file: string, opts: { public_id: string }) => ({
        public_id: opts.public_id,
        secure_url: cdnA,
        width: 800,
        height: 600,
        bytes: 4096,
      }));

      const summary = await syncCloudinaryAssets(prisma, {
        publicRoot,
        uploadFile,
      });

      expect(summary).toEqual({ uploaded: 1, mappedUrls: 2 });
      expect(uploadFile).toHaveBeenCalledTimes(1);
      expect(mediaUpdate).toHaveBeenCalledWith({
        where: { id: "m_a" },
        data: {
          publicId: "weezard/seed-assets/home/hero-banner/man-with-laptop",
          secureUrl: cdnA,
          width: 800,
          height: 600,
          bytes: 4096,
        },
      });
      expect(pageUpdate).toHaveBeenCalledWith({
        where: { id: "pg1" },
        data: {
          sections: { hero: { heroImage: { src: cdnA } } },
          ogImageUrl: cdnA,
        },
      });
      expect(serviceUpdate).toHaveBeenCalledWith({
        where: { id: "sv1" },
        data: { sections: { hero: { heroImage: { src: cdnA } } } },
      });
      expect(portfolioUpdate).toHaveBeenCalledWith({
        where: { id: "pf1" },
        data: { caseStudy: { gallery: [{ src: cdnA }] } },
      });
      expect(blogUpdate).toHaveBeenCalledWith({
        where: { id: "bp1" },
        data: { content: { blocks: [{ type: "image", src: cdnA }] } },
      });
      expect(testimonialUpdate).toHaveBeenCalledWith({
        where: { id: "ts1" },
        data: { authorAvatarUrl: cdnB },
      });
    });
  });

  describe("CLI safety guards (AC-6, AC-4)", () => {
    const tsxCli = path.resolve(
      process.cwd(),
      "node_modules/tsx/dist/cli.mjs"
    );

    it("rejects --force-reset in NODE_ENV=production without ALLOW_PRODUCTION_SEED_RESET=true", () => {
      const env = { ...process.env };
      delete env.ALLOW_PRODUCTION_SEED_RESET;
      env.NODE_ENV = "production";
      env.DATABASE_URL = "postgresql://invalid:invalid@127.0.0.1:1/unused";

      const res = spawnSync(
        process.execPath,
        [tsxCli, "prisma/seed.ts", "--force-reset"],
        {
          cwd: process.cwd(),
          env,
          encoding: "utf8",
        }
      );

      expect(res.status).not.toBe(0);
      expect(res.stderr).toContain(
        "Refusing to run --force-reset in production without ALLOW_PRODUCTION_SEED_RESET=true."
      );
    }, 15000);

    it("fails fast in seed-cloudinary.ts when Cloudinary env vars are missing", () => {
      const env = {
        ...process.env,
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: "",
        NEXT_PUBLIC_CLOUDINARY_API_KEY: "",
        CLOUDINARY_API_SECRET: "",
      };

      const res = spawnSync(
        process.execPath,
        [tsxCli, "prisma/seed-cloudinary.ts"],
        {
          cwd: process.cwd(),
          env,
          encoding: "utf8",
        }
      );

      expect(res.status).not.toBe(0);
      expect(res.stderr).toContain("Invalid environment configuration");
    }, 15000);
  });
});
