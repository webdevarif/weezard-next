/**
 * @fileoverview Public reader and static fallback for `SiteChromeConfig` and
 * assigned `NavigationMenu` trees (`Header` and `Footer`, Spec 0012).
 */

import { prisma } from "@/lib/db/prisma";
import {
  footerSocialLinkSchema,
  isSafeNavigationHref,
  type FooterSocialLink,
  type NavigationActionType,
} from "@/lib/validation/navigation";
import {
  DEFAULT_SITE_CHROME,
  formatCopyrightText,
  type PublicNavItem,
  type PublicSiteChrome,
} from "./site-chrome-defaults";

export {
  DEFAULT_SITE_CHROME,
  formatCopyrightText,
  type PublicNavItem,
  type PublicSiteChrome,
};

interface RawMenuItemRow {
  id: string;
  parentId: string | null;
  label: string;
  actionType: string;
  href: string | null;
  openInNewTab: boolean;
  sortOrder: number;
  isPublished: boolean;
}

function normalizeNavItem(row: RawMenuItemRow): PublicNavItem | null {
  const actionType: NavigationActionType =
    row.actionType === "CONSULTATION_MODAL" ? "CONSULTATION_MODAL" : "LINK";

  if (actionType === "LINK") {
    if (!row.href || !isSafeNavigationHref(row.href)) {
      return null;
    }
  }

  return {
    id: row.id,
    label: row.label,
    actionType,
    href: actionType === "LINK" ? row.href : null,
    openInNewTab: Boolean(row.openInNewTab),
  };
}

/**
 * Converts a flat list of published `NavigationMenuItem` rows into a validated
 * 2-level navigation tree ordered by `sortOrder`.
 */
export function buildNavTree(rows: RawMenuItemRow[] | null | undefined): PublicNavItem[] {
  if (!rows || rows.length === 0) return [];

  const published = rows.filter((r) => r.isPublished);
  const childrenByParent = new Map<string, PublicNavItem[]>();

  for (const row of published) {
    if (!row.parentId) continue;
    const normalized = normalizeNavItem(row);
    if (!normalized) continue;
    const list = childrenByParent.get(row.parentId) ?? [];
    list.push(normalized);
    childrenByParent.set(row.parentId, list);
  }

  const topLevel: PublicNavItem[] = [];
  for (const row of published) {
    if (row.parentId !== null) continue;
    const normalized = normalizeNavItem(row);
    if (!normalized) continue;
    const children = childrenByParent.get(row.id);
    if (children && children.length > 0) {
      normalized.items = children;
    }
    topLevel.push(normalized);
  }

  return topLevel;
}

/**
 * Fetches and validates the singleton `SiteChromeConfig` and its assigned
 * `NavigationMenu` trees. Falls back cleanly to `DEFAULT_SITE_CHROME` if
 * unseeded or if the database is unreachable.
 */
export async function getValidatedSiteChrome(): Promise<PublicSiteChrome> {
  try {
    const config = await prisma.siteChromeConfig.findUnique({
      where: { key: "default" },
      include: {
        headerLogo: {
          select: {
            secureUrl: true,
            url: true,
            altText: true,
          },
        },
        headerMenu: {
          include: {
            items: {
              where: { isPublished: true },
              orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
          },
        },
        footerCol1Menu: {
          include: {
            items: {
              where: { isPublished: true },
              orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
          },
        },
        footerCol2Menu: {
          include: {
            items: {
              where: { isPublished: true },
              orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
          },
        },
        footerLegalMenu: {
          include: {
            items: {
              where: { isPublished: true },
              orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
          },
        },
      },
    });

    if (!config) {
      return DEFAULT_SITE_CHROME;
    }

    const rawLogoUrl = config.headerLogo?.secureUrl ?? config.headerLogo?.url ?? null;
    const logoUrl =
      rawLogoUrl && isSafeNavigationHref(rawLogoUrl)
        ? rawLogoUrl
        : DEFAULT_SITE_CHROME.header.logoUrl;

    const ctaAction: NavigationActionType =
      config.headerCtaAction === "LINK" ? "LINK" : "CONSULTATION_MODAL";
    const ctaHref =
      ctaAction === "LINK" && config.headerCtaHref && isSafeNavigationHref(config.headerCtaHref)
        ? config.headerCtaHref
        : DEFAULT_SITE_CHROME.header.ctaHref;

    const parsedSocials: FooterSocialLink[] = [];
    if (Array.isArray(config.footerSocialLinks)) {
      for (const entry of config.footerSocialLinks) {
        const result = footerSocialLinkSchema.safeParse(entry);
        if (result.success) {
          parsedSocials.push(result.data);
        }
      }
    }

    return {
      header: {
        logoUrl,
        logoAlt: config.headerLogoAlt || config.headerLogo?.altText || DEFAULT_SITE_CHROME.header.logoAlt,
        menuItems: config.headerMenu
          ? buildNavTree(config.headerMenu.items)
          : [],
        ctaLabel: config.headerCtaLabel || DEFAULT_SITE_CHROME.header.ctaLabel,
        ctaAction: ctaAction === "LINK" && !ctaHref ? "CONSULTATION_MODAL" : ctaAction,
        ctaHref,
      },
      footer: {
        col1Title: config.footerCol1Title || DEFAULT_SITE_CHROME.footer.col1Title,
        col1Items: config.footerCol1Menu
          ? buildNavTree(config.footerCol1Menu.items)
          : [],
        col2Title: config.footerCol2Title || DEFAULT_SITE_CHROME.footer.col2Title,
        col2Items: config.footerCol2Menu
          ? buildNavTree(config.footerCol2Menu.items)
          : [],
        legalItems: config.footerLegalMenu
          ? buildNavTree(config.footerLegalMenu.items)
          : [],
        proposalTitle: config.footerProposalTitle || DEFAULT_SITE_CHROME.footer.proposalTitle,
        proposalPlaceholder:
          config.footerProposalPlaceholder || DEFAULT_SITE_CHROME.footer.proposalPlaceholder,
        proposalButtonLabel:
          config.footerProposalButtonLabel || DEFAULT_SITE_CHROME.footer.proposalButtonLabel,
        letsTalkLabel: config.footerLetsTalkLabel || DEFAULT_SITE_CHROME.footer.letsTalkLabel,
        letsTalkHref: isSafeNavigationHref(config.footerLetsTalkHref)
          ? config.footerLetsTalkHref
          : DEFAULT_SITE_CHROME.footer.letsTalkHref,
        contactTitle: config.footerContactTitle || DEFAULT_SITE_CHROME.footer.contactTitle,
        address: config.footerAddress || DEFAULT_SITE_CHROME.footer.address,
        addressUrl: isSafeNavigationHref(config.footerAddressUrl)
          ? config.footerAddressUrl
          : DEFAULT_SITE_CHROME.footer.addressUrl,
        email: config.footerEmail || DEFAULT_SITE_CHROME.footer.email,
        phone: config.footerPhone || DEFAULT_SITE_CHROME.footer.phone,
        whatsappUrl:
          config.footerWhatsappUrl && isSafeNavigationHref(config.footerWhatsappUrl)
            ? config.footerWhatsappUrl
            : null,
        socialLinks: parsedSocials,
        copyright: config.footerCopyright || DEFAULT_SITE_CHROME.footer.copyright,
      },
    };
  } catch (error) {
    console.error("[cms] DB read failed for SiteChromeConfig:", error);
    return DEFAULT_SITE_CHROME;
  }
}
