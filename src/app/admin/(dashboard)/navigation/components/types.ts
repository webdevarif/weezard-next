/**
 * @fileoverview Shared TypeScript DTOs for the `/admin/navigation` dashboard UI.
 */

import type {
  FooterSocialLink,
  NavigationActionType,
} from "@/lib/validation/navigation";

export type NavigationTab = "menus" | "header" | "footer";

export interface AdminNavigationMenuItem {
  id: string;
  menuId: string;
  parentId: string | null;
  label: string;
  actionType: NavigationActionType;
  href: string | null;
  openInNewTab: boolean;
  sortOrder: number;
  isPublished: boolean;
}

export interface AdminNavigationMenu {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  itemCount: number;
  assignedSlots: string[];
  items?: AdminNavigationMenuItem[];
}

export interface AdminMediaSummary {
  id: string;
  url: string;
  secureUrl: string;
  filename: string;
  altText: string | null;
  width: number | null;
  height: number | null;
}

export interface AdminSiteChromeConfig {
  id: string | null;
  headerLogoId: string | null;
  headerLogo: AdminMediaSummary | null;
  headerLogoAlt: string;
  headerMenuId: string | null;
  headerCtaLabel: string;
  headerCtaAction: NavigationActionType;
  headerCtaHref: string | null;
  footerCol1Title: string;
  footerCol1MenuId: string | null;
  footerCol2Title: string;
  footerCol2MenuId: string | null;
  footerLegalMenuId: string | null;
  footerProposalTitle: string;
  footerProposalPlaceholder: string;
  footerProposalButtonLabel: string;
  footerLetsTalkLabel: string;
  footerLetsTalkHref: string;
  footerContactTitle: string;
  footerAddress: string;
  footerAddressUrl: string;
  footerEmail: string;
  footerPhone: string;
  footerWhatsappUrl: string | null;
  footerSocialLinks: FooterSocialLink[];
  footerCopyright: string;
}
