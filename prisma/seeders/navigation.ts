/**
 * @fileoverview Non-destructive seeder for default `NavigationMenu`, `NavigationMenuItem`,
 * and singleton `SiteChromeConfig` matching the original hardcoded Header and Footer.
 */

import type { PrismaClient } from "../../src/generated/prisma/client";
import type { SeederResult } from "./types";

interface DefaultMenuItemSeed {
  label: string;
  actionType?: "LINK" | "CONSULTATION_MODAL";
  href?: string | null;
  openInNewTab?: boolean;
  children?: Omit<DefaultMenuItemSeed, "children">[];
}

interface DefaultMenuSeed {
  name: string;
  slug: string;
  description: string;
  items: DefaultMenuItemSeed[];
}

const DEFAULT_MENUS: DefaultMenuSeed[] = [
  {
    name: "Header Navigation",
    slug: "header-main",
    description: "Primary desktop and mobile header navigation links",
    items: [
      { label: "Home", href: "/" },
      {
        label: "Services",
        href: "/services",
        children: [
          { label: "Web Design", href: "/services/web-design" },
          { label: "Website Development", href: "/services/web-development" },
          { label: "Digital Marketing", href: "/services/digital-marketing" },
        ],
      },
      { label: "Portfolio", href: "/portfolio" },
      { label: "Blog", href: "/blog" },
      { label: "About Us", href: "/about-us" },
      { label: "Contact", href: "/contact-us" },
    ],
  },
  {
    name: "Footer Quick Links",
    slug: "footer-quick-links",
    description: "First link column in the public website footer",
    items: [
      { label: "Home", href: "/" },
      { label: "Pricing", href: "/pricing" },
      { label: "Portfolio", href: "/portfolio" },
      { label: "Blog", href: "/blog" },
      { label: "About Us", href: "/about-us" },
      { label: "Contact", href: "/contact-us" },
      { label: "Review", href: "/reviews" },
    ],
  },
  {
    name: "Footer Services",
    slug: "footer-services",
    description: "Second link column in the public website footer",
    items: [
      { label: "Web Design", href: "/services/web-design" },
      { label: "Development", href: "/services/web-development" },
      { label: "Marketing", href: "/services/digital-marketing" },
      { label: "SEO", href: "/services/digital-marketing" },
      { label: "Content writing", href: "/services/digital-marketing" },
      { label: "Logo & Branding", href: "/services/web-design" },
    ],
  },
  {
    name: "Footer Legal Links",
    slug: "footer-legal",
    description: "Legal links displayed alongside the footer copyright notice",
    items: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms & Conditions", href: "/terms-of-service" },
    ],
  },
];

const DEFAULT_SOCIAL_LINKS = [
  { platform: "facebook", label: "Facebook", url: "https://facebook.com" },
  { platform: "instagram", label: "Instagram", url: "https://instagram.com" },
  { platform: "x", label: "X", url: "https://x.com" },
  { platform: "linkedin", label: "LinkedIn", url: "https://linkedin.com" },
];

/**
 * Seeds default navigation menus and the singleton `SiteChromeConfig` if missing.
 * Preserves any existing menus, items, or site chrome edits made by admins.
 */
export async function seedNavigation(
  prisma: PrismaClient
): Promise<SeederResult[]> {
  let menusInserted = 0;
  let menusSkipped = 0;
  let itemsInserted = 0;
  const menuIdsBySlug = new Map<string, string>();

  for (const menuSeed of DEFAULT_MENUS) {
    const existing = await prisma.navigationMenu.findUnique({
      where: { slug: menuSeed.slug },
      select: { id: true, _count: { select: { items: true } } },
    });

    if (existing) {
      menuIdsBySlug.set(menuSeed.slug, existing.id);
      menusSkipped += 1;
      continue;
    }

    const created = await prisma.navigationMenu.create({
      data: {
        name: menuSeed.name,
        slug: menuSeed.slug,
        description: menuSeed.description,
      },
    });
    menuIdsBySlug.set(menuSeed.slug, created.id);
    menusInserted += 1;

    for (let i = 0; i < menuSeed.items.length; i += 1) {
      const item = menuSeed.items[i];
      const parent = await prisma.navigationMenuItem.create({
        data: {
          menuId: created.id,
          label: item.label,
          actionType: item.actionType ?? "LINK",
          href: item.href ?? null,
          openInNewTab: item.openInNewTab ?? false,
          sortOrder: i,
          isPublished: true,
        },
      });
      itemsInserted += 1;

      if (item.children?.length) {
        for (let j = 0; j < item.children.length; j += 1) {
          const child = item.children[j];
          await prisma.navigationMenuItem.create({
            data: {
              menuId: created.id,
              parentId: parent.id,
              label: child.label,
              actionType: child.actionType ?? "LINK",
              href: child.href ?? null,
              openInNewTab: child.openInNewTab ?? false,
              sortOrder: j,
              isPublished: true,
            },
          });
          itemsInserted += 1;
        }
      }
    }
  }

  let chromeInserted = 0;
  let chromeSkipped = 0;

  const existingChrome = await prisma.siteChromeConfig.findUnique({
    where: { key: "default" },
    select: { id: true },
  });

  if (existingChrome) {
    chromeSkipped = 1;
  } else {
    await prisma.siteChromeConfig.create({
      data: {
        key: "default",
        headerLogoAlt: "Weezard Logo",
        headerMenuId: menuIdsBySlug.get("header-main") ?? null,
        headerCtaLabel: "Get a Free Consultation",
        headerCtaAction: "CONSULTATION_MODAL",
        headerCtaHref: null,
        footerCol1Title: "Quick Links",
        footerCol1MenuId: menuIdsBySlug.get("footer-quick-links") ?? null,
        footerCol2Title: "Services",
        footerCol2MenuId: menuIdsBySlug.get("footer-services") ?? null,
        footerLegalMenuId: menuIdsBySlug.get("footer-legal") ?? null,
        footerProposalTitle: "Check out how we can help your business thrive!",
        footerProposalPlaceholder: "Enter your website",
        footerProposalButtonLabel: "Send me a Proposal",
        footerLetsTalkLabel: "LET’S TALK!",
        footerLetsTalkHref: "/contact-us",
        footerContactTitle: "Contact Us",
        footerAddress: "Somewhere in Bangladesh",
        footerAddressUrl: "https://maps.app.goo.gl/XQgqV4b915YZwE2x6",
        footerEmail: "mailernaam@weezard.com",
        footerPhone: "+88 01212131415",
        footerWhatsappUrl: "https://wa.me/1234567890",
        footerSocialLinks: DEFAULT_SOCIAL_LINKS,
        footerCopyright: "© {year} Weezard. All Rights Reserved.",
      },
    });
    chromeInserted = 1;
  }

  return [
    { entity: "NavigationMenu", inserted: menusInserted, skipped: menusSkipped },
    { entity: "NavigationMenuItem", inserted: itemsInserted, skipped: 0 },
    { entity: "SiteChromeConfig", inserted: chromeInserted, skipped: chromeSkipped },
  ];
}
