/**
 * @fileoverview Framed two-panel authentication surface for Weezard Admin.
 * Pairs a branded navy context panel on desktop with the centered form card.
 */

import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";

interface AuthShellProps {
  children: React.ReactNode;
}

export default function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Top utility bar */}
      <header className="w-full border-b border-solid border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="font-dm-sans text-base font-bold tracking-tight text-navy">
                Weezard
              </span>
              <span className="ml-1.5 rounded bg-blue/10 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-blue">
                Admin
              </span>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary transition-colors hover:text-navy"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to website</span>
          </Link>
        </div>
      </header>

      {/* Main split surface */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-solid border-slate-200 bg-white shadow-sm lg:grid-cols-5">
          {/* Branded editorial panel (visible on desktop) */}
          <aside className="hidden flex-col justify-between bg-navy p-8 text-white lg:col-span-2 lg:flex">
            <div className="space-y-4">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
                Internal CMS Workspace
              </p>
              <h2 className="font-dm-sans text-2xl font-bold leading-snug text-white">
                Manage Weezard content, media, and leads in one place.
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Protected access for authorized Weezard team members. All sessions are verified on the server and expire automatically.
              </p>
            </div>

            <div className="space-y-2 border-t border-solid border-white/10 pt-6 text-xs text-slate-300">
              <p className="font-medium text-white">Security notice</p>
              <p>
                Public sign up is disabled. Contact an administrator if you need account access.
              </p>
            </div>
          </aside>

          {/* Form surface */}
          <section className="p-6 sm:p-10 lg:col-span-3">{children}</section>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-secondary">
        Weezard Internal CMS &middot; Protected Administrative Area
      </footer>
    </div>
  );
}
