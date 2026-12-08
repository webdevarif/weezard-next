import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminUnauthorizedError } from "@/lib/auth/session";
import { DEFAULT_SITE_CHROME } from "@/lib/cms/site-chrome-defaults";
import { GET, PATCH } from "./route";

const {
  mockRequireAdminApi,
  mockSiteChromeFindUnique,
  mockSiteChromeUpsert,
  mockMenuFindMany,
  mockMediaAssetFindUnique,
  mockRevalidateSiteChromeLayouts,
} = vi.hoisted(() => ({
  mockRequireAdminApi: vi.fn(),
  mockSiteChromeFindUnique: vi.fn(),
  mockSiteChromeUpsert: vi.fn(),
  mockMenuFindMany: vi.fn(),
  mockMediaAssetFindUnique: vi.fn(),
  mockRevalidateSiteChromeLayouts: vi.fn(),
}));

vi.mock("@/lib/auth/session", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/session")>();
  return {
    ...actual,
    requireAdminApi: mockRequireAdminApi,
  };
});

vi.mock("@/lib/cms/navigation-revalidate", () => ({
  revalidateSiteChromeLayouts: mockRevalidateSiteChromeLayouts,
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    siteChromeConfig: {
      findUnique: mockSiteChromeFindUnique,
      upsert: mockSiteChromeUpsert,
    },
    navigationMenu: {
      findMany: mockMenuFindMany,
    },
    mediaAsset: {
      findUnique: mockMediaAssetFindUnique,
    },
  },
}));

function buildValidSiteChromeBody() {
  return {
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

describe("Admin Site Chrome API (Spec 0012 AC-2, AC-3, AC-5, AC-6, AC-7)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireAdminApi.mockResolvedValue({ user: { id: "admin-1" } });
  });

  it("returns 401 when unauthenticated on GET and PATCH", async () => {
    mockRequireAdminApi.mockRejectedValue(new AdminUnauthorizedError());

    const getRes = await GET();
    expect(getRes.status).toBe(401);

    const patchRes = await PATCH(
      new NextRequest("http://localhost:3000/api/admin/site-chrome", {
        method: "PATCH",
        body: JSON.stringify(buildValidSiteChromeBody()),
      })
    );
    expect(patchRes.status).toBe(401);
  });

  it("returns static fallback config on GET when SiteChromeConfig row does not exist", async () => {
    mockSiteChromeFindUnique.mockResolvedValue(null);
    mockMenuFindMany.mockResolvedValue([]);

    const res = await GET();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.config.id).toBeNull();
    expect(body.config.headerCtaLabel).toBe(DEFAULT_SITE_CHROME.header.ctaLabel);
  });

  it("rejects unsafe CTA or WhatsApp URLs with 422 and upserts valid config with layout revalidation", async () => {
    const invalidPayload = {
      ...buildValidSiteChromeBody(),
      footerLetsTalkHref: "javascript:alert(1)",
    };

    const badRes = await PATCH(
      new NextRequest("http://localhost:3000/api/admin/site-chrome", {
        method: "PATCH",
        body: JSON.stringify(invalidPayload),
      })
    );
    expect(badRes.status).toBe(422);
    expect(mockSiteChromeUpsert).not.toHaveBeenCalled();

    const validPayload = buildValidSiteChromeBody();
    mockSiteChromeUpsert.mockResolvedValue({
      id: "chrome-1",
      key: "default",
      ...validPayload,
      headerLogo: null,
    });

    const okRes = await PATCH(
      new NextRequest("http://localhost:3000/api/admin/site-chrome", {
        method: "PATCH",
        body: JSON.stringify(validPayload),
      })
    );
    expect(okRes.status).toBe(200);
    expect(mockRevalidateSiteChromeLayouts).toHaveBeenCalledTimes(1);
  });
});
