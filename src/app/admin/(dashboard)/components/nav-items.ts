/**
 * @fileoverview Shared navigation definitions for the Weezard Admin sidebar.
 */

export type AdminNavIcon =
  | "dashboard"
  | "media"
  | "pages"
  | "services"
  | "blog"
  | "pricing"
  | "portfolio"
  | "testimonials"
  | "leads"
  | "navigation";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: AdminNavIcon;
  badge?: string;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: "dashboard" },
  { label: "Media Library", href: "/admin/media", icon: "media" },
  { label: "Pages", href: "/admin/pages", icon: "pages" },
  { label: "Services", href: "/admin/services", icon: "services" },
  { label: "Blog", href: "/admin/blog", icon: "blog" },
  { label: "Pricing", href: "/admin/pricing", icon: "pricing" },
  { label: "Portfolio", href: "/admin/portfolio", icon: "portfolio" },
  { label: "Testimonials", href: "/admin/testimonials", icon: "testimonials" },
  { label: "Leads", href: "/admin/leads", icon: "leads" },
  { label: "Navigation", href: "/admin/navigation", icon: "navigation" },
];
