/**
 * @fileoverview `/admin/navigation` Server Component page.
 * Enforces `requireAdminSession("/admin/navigation")`, loads all navigation menus
 * and the singleton `SiteChromeConfig`, and renders `NavigationManagerClient`.
 */

import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth/session";
import { DEFAULT_SITE_CHROME } from "@/lib/cms/site-chrome-defaults";
import { prisma } from "@/lib/db/prisma";
import { footerSocialLinkSchema, type FooterSocialLink } from "@/lib/validation/navigation";
import NavigationManagerClient from "./components/NavigationManagerClient";
import type {
  AdminNavigationMenu,
  AdminSiteChromeConfig,
} from "./components/types";

export const metadata: Metadata = {
  title: "Navigation & Site Chrome",
};

export const dynamic = "force-dynamic";

export default async function AdminNavigationPage() {
  await requireAdminSession("/admin/navigation");

  const [menus, config] = await Promise.all([
    prisma.navigationMenu.findMany({
      orderBy: [{ createdAt: "asc" }],
      include: {
        items: {
          orderBy: [{ parentId: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    }),
    prisma.siteChromeConfig.findUnique({
      where: { key: "default" },
      include: {
        headerLogo: {
          select: {
            id: true,
            url: true,
            secureUrl: true,
            filename: true,
            altText: true,
            width: true,
            height: true,
          },
        },
      },
    }),
  ]);

  const initialMenus: AdminNavigationMenu[] = menus.map((menu) => {
    const assignedSlots: string[] = [];
    if (config?.headerMenuId === menu.id) assignedSlots.push("Header Menu");
    if (config?.footerCol1MenuId === menu.id) assignedSlots.push("Footer Column 1");
    if (config?.footerCol2MenuId === menu.id) assignedSlots.push("Footer Column 2");
    if (config?.footerLegalMenuId === menu.id) assignedSlots.push("Footer Legal Links");

    return {
      id: menu.id,
      name: menu.name,
      slug: menu.slug,
      description: menu.description,
      itemCount: menu.items.length,
      assignedSlots,
      items: menu.items.map((item) => ({
        id: item.id,
        menuId: item.menuId,
        parentId: item.parentId,
        label: item.label,
        actionType:
          item.actionType === "CONSULTATION_MODAL"
            ? "CONSULTATION_MODAL"
            : "LINK",
        href: item.href,
        openInNewTab: item.openInNewTab,
        sortOrder: item.sortOrder,
        isPublished: item.isPublished,
      })),
    };
  });

  const parsedSocials: FooterSocialLink[] = [];
  if (config && Array.isArray(config.footerSocialLinks)) {
    for (const entry of config.footerSocialLinks) {
      const result = footerSocialLinkSchema.safeParse(entry);
      if (result.success) parsedSocials.push(result.data);
    }
  }

  const initialConfig: AdminSiteChromeConfig = config
    ? {
        id: config.id,
        headerLogoId: config.headerLogoId,
        headerLogo: config.headerLogo,
        headerLogoAlt: config.headerLogoAlt,
        headerMenuId: config.headerMenuId,
        headerCtaLabel: config.headerCtaLabel,
        headerCtaAction:
          config.headerCtaAction === "LINK" ? "LINK" : "CONSULTATION_MODAL",
        headerCtaHref: config.headerCtaHref,
        footerCol1Title: config.footerCol1Title,
        footerCol1MenuId: config.footerCol1MenuId,
        footerCol2Title: config.footerCol2Title,
        footerCol2MenuId: config.footerCol2MenuId,
        footerLegalMenuId: config.footerLegalMenuId,
        footerProposalTitle: config.footerProposalTitle,
        footerProposalPlaceholder: config.footerProposalPlaceholder,
        footerProposalButtonLabel: config.footerProposalButtonLabel,
        footerLetsTalkLabel: config.footerLetsTalkLabel,
        footerLetsTalkHref: config.footerLetsTalkHref,
        footerContactTitle: config.footerContactTitle,
        footerAddress: config.footerAddress,
        footerAddressUrl: config.footerAddressUrl,
        footerEmail: config.footerEmail,
        footerPhone: config.footerPhone,
        footerWhatsappUrl: config.footerWhatsappUrl,
        footerSocialLinks: parsedSocials,
        footerCopyright: config.footerCopyright,
      }
    : {
        id: null,
        headerLogoId: null,
        headerLogo: null,
        headerLogoAlt: DEFAULT_SITE_CHROME.header.logoAlt,
        headerMenuId: null,
        headerCtaLabel: DEFAULT_SITE_CHROME.header.ctaLabel,
        headerCtaAction: DEFAULT_SITE_CHROME.header.ctaAction,
        headerCtaHref: DEFAULT_SITE_CHROME.header.ctaHref,
        footerCol1Title: DEFAULT_SITE_CHROME.footer.col1Title,
        footerCol1MenuId: null,
        footerCol2Title: DEFAULT_SITE_CHROME.footer.col2Title,
        footerCol2MenuId: null,
        footerLegalMenuId: null,
        footerProposalTitle: DEFAULT_SITE_CHROME.footer.proposalTitle,
        footerProposalPlaceholder: DEFAULT_SITE_CHROME.footer.proposalPlaceholder,
        footerProposalButtonLabel: DEFAULT_SITE_CHROME.footer.proposalButtonLabel,
        footerLetsTalkLabel: DEFAULT_SITE_CHROME.footer.letsTalkLabel,
        footerLetsTalkHref: DEFAULT_SITE_CHROME.footer.letsTalkHref,
        footerContactTitle: DEFAULT_SITE_CHROME.footer.contactTitle,
        footerAddress: DEFAULT_SITE_CHROME.footer.address,
        footerAddressUrl: DEFAULT_SITE_CHROME.footer.addressUrl,
        footerEmail: DEFAULT_SITE_CHROME.footer.email,
        footerPhone: DEFAULT_SITE_CHROME.footer.phone,
        footerWhatsappUrl: DEFAULT_SITE_CHROME.footer.whatsappUrl,
        footerSocialLinks: DEFAULT_SITE_CHROME.footer.socialLinks,
        footerCopyright: DEFAULT_SITE_CHROME.footer.copyright,
      };

  return (
    <NavigationManagerClient
      initialMenus={initialMenus}
      initialConfig={initialConfig}
    />
  );
}
