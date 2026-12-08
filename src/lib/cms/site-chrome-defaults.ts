/**
 * @fileoverview Client-safe types, static fallback (`DEFAULT_SITE_CHROME`), and
 * formatting helpers for `Header` and `Footer` site chrome configuration.
 */

import type {
  FooterSocialLink,
  NavigationActionType,
} from "@/lib/validation/navigation";

export interface PublicNavItem {
  id: string;
  label: string;
  actionType: NavigationActionType;
  href: string | null;
  openInNewTab: boolean;
  items?: PublicNavItem[];
}

export interface PublicSiteChrome {
  header: {
    logoUrl: string;
    logoAlt: string;
    menuItems: PublicNavItem[];
    ctaLabel: string;
    ctaAction: NavigationActionType;
    ctaHref: string | null;
  };
  footer: {
    col1Title: string;
    col1Items: PublicNavItem[];
    col2Title: string;
    col2Items: PublicNavItem[];
    legalItems: PublicNavItem[];
    proposalTitle: string;
    proposalPlaceholder: string;
    proposalButtonLabel: string;
    letsTalkLabel: string;
    letsTalkHref: string;
    contactTitle: string;
    address: string;
    addressUrl: string;
    email: string;
    phone: string;
    whatsappUrl: string | null;
    socialLinks: FooterSocialLink[];
    copyright: string;
  };
}

export const DEFAULT_SITE_CHROME: PublicSiteChrome = {
  header: {
    logoUrl: "/header-logo.svg",
    logoAlt: "Logo",
    menuItems: [
      {
        id: "default-home",
        label: "Home",
        actionType: "LINK",
        href: "/",
        openInNewTab: false,
      },
      {
        id: "default-services",
        label: "Services",
        actionType: "LINK",
        href: "/services",
        openInNewTab: false,
        items: [
          {
            id: "default-web-design",
            label: "Web Design",
            actionType: "LINK",
            href: "/services/web-design",
            openInNewTab: false,
          },
          {
            id: "default-web-dev",
            label: "Website Development",
            actionType: "LINK",
            href: "/services/web-development",
            openInNewTab: false,
          },
          {
            id: "default-digital-marketing",
            label: "Digital Marketing",
            actionType: "LINK",
            href: "/services/digital-marketing",
            openInNewTab: false,
          },
        ],
      },
      {
        id: "default-portfolio",
        label: "Portfolio",
        actionType: "LINK",
        href: "/portfolio",
        openInNewTab: false,
      },
      {
        id: "default-blog",
        label: "Blog",
        actionType: "LINK",
        href: "/blog",
        openInNewTab: false,
      },
      {
        id: "default-about",
        label: "About Us",
        actionType: "LINK",
        href: "/about-us",
        openInNewTab: false,
      },
      {
        id: "default-contact",
        label: "Contact",
        actionType: "LINK",
        href: "/contact-us",
        openInNewTab: false,
      },
    ],
    ctaLabel: "Get a Free Consultation",
    ctaAction: "CONSULTATION_MODAL",
    ctaHref: null,
  },
  footer: {
    col1Title: "Quick Links",
    col1Items: [
      { id: "fc1-1", label: "Home", actionType: "LINK", href: "/", openInNewTab: false },
      { id: "fc1-2", label: "pricing", actionType: "LINK", href: "/pricing", openInNewTab: false },
      { id: "fc1-3", label: "Portfolio", actionType: "LINK", href: "/portfolio", openInNewTab: false },
      { id: "fc1-4", label: "Blog", actionType: "LINK", href: "/blog", openInNewTab: false },
      { id: "fc1-5", label: "About Us", actionType: "LINK", href: "/about-us", openInNewTab: false },
      { id: "fc1-6", label: "Contact", actionType: "LINK", href: "/contact-us", openInNewTab: false },
      { id: "fc1-7", label: "Review", actionType: "LINK", href: "/reviews", openInNewTab: false },
    ],
    col2Title: "Services",
    col2Items: [
      { id: "fc2-1", label: "Web Design", actionType: "LINK", href: "/services/web-design", openInNewTab: false },
      { id: "fc2-2", label: "Development", actionType: "LINK", href: "/services/web-development", openInNewTab: false },
      { id: "fc2-3", label: "Marketing", actionType: "LINK", href: "/services/digital-marketing", openInNewTab: false },
      { id: "fc2-4", label: "SEO", actionType: "LINK", href: "/services/digital-marketing", openInNewTab: false },
      { id: "fc2-5", label: "Content writing", actionType: "LINK", href: "/services/digital-marketing", openInNewTab: false },
      { id: "fc2-6", label: "Logo & Branding", actionType: "LINK", href: "/services/web-design", openInNewTab: false },
    ],
    legalItems: [
      { id: "fl-1", label: "Privacy Policy", actionType: "LINK", href: "/privacy-policy", openInNewTab: false },
      { id: "fl-2", label: "Terms & Conditions", actionType: "LINK", href: "/terms-of-service", openInNewTab: false },
    ],
    proposalTitle: "Check out how we can help your business thrive!",
    proposalPlaceholder: "Enter your website",
    proposalButtonLabel: "Send me a Proposal",
    letsTalkLabel: "LET’S TALK!",
    letsTalkHref: "/contact-us",
    contactTitle: "Contact Us",
    address: "Somewhere in Bangladesh",
    addressUrl: "https://maps.app.goo.gl/XQgqV4b915YZwE2x6",
    email: "mailernaam@weezard.com",
    phone: "+88 01212131415",
    whatsappUrl: "https://wa.me/1234567890",
    socialLinks: [
      { platform: "facebook", label: "Facebook", url: "https://facebook.com" },
      { platform: "instagram", label: "Instagram", url: "https://instagram.com" },
      { platform: "x", label: "X", url: "https://x.com" },
      { platform: "linkedin", label: "LinkedIn", url: "https://linkedin.com" },
    ],
    copyright: "© {year} Weezard. All Rights Reserved.",
  },
};

/**
 * Formats copyright text by replacing `{year}` with the current year.
 */
export function formatCopyrightText(template: string): string {
  return template.replace(/\{year\}/g, String(new Date().getFullYear()));
}
