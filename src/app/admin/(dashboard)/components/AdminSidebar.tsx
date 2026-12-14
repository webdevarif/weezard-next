/**
 * @fileoverview Responsive sidebar navigation for Weezard Admin (desktop rail + mobile drawer).
 */

"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Image as ImageIcon,
  FileText,
  Briefcase,
  PenSquare,
  CreditCard,
  FolderKanban,
  MessageSquareQuote,
  Inbox,
  PanelTop,
  ShieldCheck,
  X,
  ExternalLink,
} from "lucide-react";
import { ADMIN_NAV_ITEMS, type AdminNavIcon } from "./nav-items";

const ICON_MAP: Record<AdminNavIcon, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  media: ImageIcon,
  pages: FileText,
  services: Briefcase,
  blog: PenSquare,
  pricing: CreditCard,
  portfolio: FolderKanban,
  testimonials: MessageSquareQuote,
  leads: Inbox,
  navigation: PanelTop,
};

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    name: string;
    email: string;
  };
}

export default function AdminSidebar({
  isOpen,
  onClose,
  user,
}: AdminSidebarProps) {
  const pathname = usePathname();

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-navy text-white">
      <div>
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between border-b border-solid border-white/10 px-5">
          <Link
            href="/admin"
            onClick={onClose}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue text-white">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="font-dm-sans text-base font-bold tracking-tight text-white">
              Weezard CMS
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation links */}
        <nav aria-label="Admin navigation" className="space-y-1 px-3 py-4">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = ICON_MAP[item.icon];
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blue text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Mobile signed-in identity + Public site shortcut */}
      <div className="space-y-3 border-t border-solid border-white/10 p-4">
        <div className="rounded-lg bg-white/5 px-3 py-2 sm:hidden">
          <p className="truncate text-xs font-semibold text-white">{user.name}</p>
          <p className="truncate text-[11px] text-slate-300">{user.email}</p>
        </div>

        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
        >
          <span>View live site</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {isOpen ? (
        <div
          id="admin-mobile-nav"
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation drawer"
        >
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] shadow-xl">
            {navContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
