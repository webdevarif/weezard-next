/**
 * @fileoverview `GET` and `PATCH /api/admin/site-chrome` — read and update the
 * singleton `SiteChromeConfig` (`key = "default"`) for Header and Footer settings.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  formatNavigationZodError,
  guardAdminApi,
} from "@/lib/cms/navigation-api-helpers";
import { revalidateSiteChromeLayouts } from "@/lib/cms/navigation-revalidate";
import { DEFAULT_SITE_CHROME } from "@/lib/cms/site-chrome";
import { prisma } from "@/lib/db/prisma";
import { siteChromeUpdateSchema } from "@/lib/validation/navigation";

function buildDefaultConfigPayload() {
  return {
    key: "default",
    headerLogoId: null,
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
}

export async function GET() {
  const unauthorized = await guardAdminApi();
  if (unauthorized) return unauthorized;

  const [config, menus] = await Promise.all([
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
    prisma.navigationMenu.findMany({
      orderBy: [{ createdAt: "asc" }],
      select: { id: true, name: true, slug: true },
    }),
  ]);

  return NextResponse.json({
    config: config ?? { id: null, ...buildDefaultConfigPayload(), headerLogo: null },
    menus,
  });
}

export async function PATCH(request: NextRequest) {
  const unauthorized = await guardAdminApi();
  if (unauthorized) return unauthorized;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = siteChromeUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatNavigationZodError(parsed.error) },
      { status: 422 }
    );
  }

  const data = parsed.data;

  // Validate foreign key references before upsert
  if (data.headerLogoId) {
    const asset = await prisma.mediaAsset.findUnique({
      where: { id: data.headerLogoId },
      select: { id: true },
    });
    if (!asset) {
      return NextResponse.json(
        { error: "Selected header logo media asset does not exist." },
        { status: 422 }
      );
    }
  }

  const menuIds = [
    data.headerMenuId,
    data.footerCol1MenuId,
    data.footerCol2MenuId,
    data.footerLegalMenuId,
  ].filter((id): id is string => Boolean(id));

  if (menuIds.length > 0) {
    const uniqueMenuIds = Array.from(new Set(menuIds));
    const foundMenus = await prisma.navigationMenu.findMany({
      where: { id: { in: uniqueMenuIds } },
      select: { id: true },
    });
    if (foundMenus.length !== uniqueMenuIds.length) {
      return NextResponse.json(
        { error: "One or more selected navigation menus do not exist." },
        { status: 422 }
      );
    }
  }

  const payload = {
    headerLogoId: data.headerLogoId ?? null,
    headerLogoAlt: data.headerLogoAlt,
    headerMenuId: data.headerMenuId ?? null,
    headerCtaLabel: data.headerCtaLabel,
    headerCtaAction: data.headerCtaAction,
    headerCtaHref:
      data.headerCtaAction === "LINK" ? (data.headerCtaHref ?? null) : null,
    footerCol1Title: data.footerCol1Title,
    footerCol1MenuId: data.footerCol1MenuId ?? null,
    footerCol2Title: data.footerCol2Title,
    footerCol2MenuId: data.footerCol2MenuId ?? null,
    footerLegalMenuId: data.footerLegalMenuId ?? null,
    footerProposalTitle: data.footerProposalTitle,
    footerProposalPlaceholder: data.footerProposalPlaceholder,
    footerProposalButtonLabel: data.footerProposalButtonLabel,
    footerLetsTalkLabel: data.footerLetsTalkLabel,
    footerLetsTalkHref: data.footerLetsTalkHref,
    footerContactTitle: data.footerContactTitle,
    footerAddress: data.footerAddress,
    footerAddressUrl: data.footerAddressUrl,
    footerEmail: data.footerEmail,
    footerPhone: data.footerPhone,
    footerWhatsappUrl: data.footerWhatsappUrl ?? null,
    footerSocialLinks: data.footerSocialLinks,
    footerCopyright: data.footerCopyright,
  };

  const config = await prisma.siteChromeConfig.upsert({
    where: { key: "default" },
    create: {
      key: "default",
      ...payload,
    },
    update: payload,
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
  });

  revalidateSiteChromeLayouts();

  return NextResponse.json({ config });
}
