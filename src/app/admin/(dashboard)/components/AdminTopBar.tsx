/**
 * @fileoverview Top bar for the protected admin shell displaying mobile menu toggle,
 * signed in admin identity, and Sign Out button.
 */

"use client";

import { Menu } from "lucide-react";
import SignOutButton from "./SignOutButton";

interface AdminTopBarProps {
  user: {
    name: string;
    email: string;
  };
  isMenuOpen: boolean;
  onOpenMenu: () => void;
}

export default function AdminTopBar({
  user,
  isMenuOpen,
  onOpenMenu,
}: AdminTopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-solid border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-expanded={isMenuOpen}
          aria-controls="admin-mobile-nav"
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-solid border-slate-200 text-navy hover:bg-slate-50 lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <span className="font-dm-sans text-sm font-semibold text-navy sm:text-base">
          Admin Workspace
        </span>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold leading-tight text-navy">
            {user.name}
          </p>
          <p className="text-xs text-secondary">{user.email}</p>
        </div>

        <SignOutButton />
      </div>
    </header>
  );
}
