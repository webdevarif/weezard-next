import { describe, expect, it } from "vitest";
import {
  isSafeNavigationHref,
  navigationMenuCreateSchema,
  navigationMenuItemCreateSchema,
  siteChromeUpdateSchema,
} from "./navigation";

describe("navigation validation schemas", () => {
  it("accepts safe relative paths, anchors, http(s), mailto, and tel URLs", () => {
    expect(isSafeNavigationHref("/services/web-design")).toBe(true);
    expect(isSafeNavigationHref("#pricing")).toBe(true);
    expect(isSafeNavigationHref("https://weezard.com")).toBe(true);
    expect(isSafeNavigationHref("http://localhost:3000/blog")).toBe(true);
    expect(isSafeNavigationHref("mailto:hello@weezard.com")).toBe(true);
    expect(isSafeNavigationHref("tel:+8801212131415")).toBe(true);
  });

  it("rejects unsafe protocols and protocol-relative URLs (AC-2)", () => {
    expect(isSafeNavigationHref("javascript:alert(1)")).toBe(false);
    expect(isSafeNavigationHref("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeNavigationHref("vbscript:msgbox(1)")).toBe(false);
    expect(isSafeNavigationHref("//evil.example.com")).toBe(false);
    expect(isSafeNavigationHref("")).toBe(false);
  });

  it("validates LINK vs CONSULTATION_MODAL menu items", () => {
    const validLink = navigationMenuItemCreateSchema.safeParse({
      label: "Services",
      actionType: "LINK",
      href: "/services",
    });
    expect(validLink.success).toBe(true);

    const invalidLink = navigationMenuItemCreateSchema.safeParse({
      label: "XSS",
      actionType: "LINK",
      href: "javascript:alert(1)",
    });
    expect(invalidLink.success).toBe(false);

    const modalItem = navigationMenuItemCreateSchema.safeParse({
      label: "Book Call",
      actionType: "CONSULTATION_MODAL",
    });
    expect(modalItem.success).toBe(true);
  });

  it("validates menu create and site chrome update payloads", () => {
    expect(
      navigationMenuCreateSchema.safeParse({ name: "Header Main" }).success
    ).toBe(true);

    const chromeResult = siteChromeUpdateSchema.safeParse({
      headerLogoId: null,
      headerLogoAlt: "Weezard Logo",
      headerMenuId: null,
      headerCtaLabel: "Get a Free Consultation",
      headerCtaAction: "CONSULTATION_MODAL",
      headerCtaHref: null,
      footerCol1Title: "Quick Links",
      footerCol1MenuId: null,
      footerCol2Title: "Services",
      footerCol2MenuId: null,
      footerLegalMenuId: null,
      footerProposalTitle: "Check out how we can help!",
      footerProposalPlaceholder: "Enter your website",
      footerProposalButtonLabel: "Send me a Proposal",
      footerLetsTalkLabel: "LET'S TALK!",
      footerLetsTalkHref: "/contact-us",
      footerContactTitle: "Contact Us",
      footerAddress: "Dhaka, Bangladesh",
      footerAddressUrl: "https://maps.google.com",
      footerEmail: "hello@weezard.com",
      footerPhone: "+88 01212131415",
      footerWhatsappUrl: "https://wa.me/1234567890",
      footerSocialLinks: [
        { platform: "facebook", label: "Facebook", url: "https://facebook.com" },
      ],
      footerCopyright: "© {year} Weezard.",
    });
    expect(chromeResult.success).toBe(true);
  });
});
